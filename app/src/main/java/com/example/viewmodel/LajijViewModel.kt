package com.example.viewmodel

import android.util.Log
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.CartEntry
import com.example.data.ContactMessage
import com.example.data.ImportedMenuDraft
import com.example.data.LajijRepository
import com.example.data.MenuItem
import com.example.data.MenuVersion
import com.example.data.RestaurantOrder
import com.example.data.RestaurantProfile
import com.example.data.SampleData
import com.example.data.StaffMember
import com.example.data.TableReservation
import com.example.data.UiState
import com.example.data.UserProfile
import com.google.firebase.firestore.FirebaseFirestoreException
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

@OptIn(ExperimentalCoroutinesApi::class)
class LajijViewModel(
    private val repository: LajijRepository,
    val currentUserId: String,
    val currentUserEmail: String,
    val currentUserName: String
) : ViewModel() {

    private val _isAdminEligible = MutableStateFlow(repository.isBootstrapAdminEmail())
    val isAdminEligible: StateFlow<Boolean> = _isAdminEligible.asStateFlow()

    private val _isAdminUnlocked = MutableStateFlow(false)
    val isAdminUnlocked: StateFlow<Boolean> = _isAdminUnlocked.asStateFlow()

    private val _snackbarMessage = MutableStateFlow<String?>(null)
    val snackbarMessage: StateFlow<String?> = _snackbarMessage.asStateFlow()

    private val _cart = MutableStateFlow<Map<String, CartEntry>>(emptyMap())
    val cart: StateFlow<Map<String, CartEntry>> = _cart.asStateFlow()

    private val _importedMenuDrafts = MutableStateFlow<List<ImportedMenuDraft>>(emptyList())
    val importedMenuDrafts: StateFlow<List<ImportedMenuDraft>> = _importedMenuDrafts.asStateFlow()

    private val _importedFileMeta = MutableStateFlow<Pair<String, String>?>(null) // sourceType to fileName
    val importedFileMeta: StateFlow<Pair<String, String>?> = _importedFileMeta.asStateFlow()

    val restaurantProfile: StateFlow<RestaurantProfile> = repository.observeRestaurantProfile()
        .catch { error ->
            unwrapOrThrow(error, "restaurant_profile")
            emit(SampleData.defaultProfile)
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(STOP_TIMEOUT_MILLIS), SampleData.defaultProfile)

    val menuState: StateFlow<UiState<List<MenuItem>>> = repository.observeMenuItems()
        .toUiState("menu_items")
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(STOP_TIMEOUT_MILLIS), UiState.Loading)

    val userProfile: StateFlow<UserProfile?> = repository.observeUserProfile(currentUserId)
        .catch { error ->
            unwrapOrThrow(error, "user_profile")
            emit(null)
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(STOP_TIMEOUT_MILLIS), null)

    val myOrdersState: StateFlow<UiState<List<RestaurantOrder>>> = repository.observeMyOrders(currentUserId)
        .toUiState("my_orders")
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(STOP_TIMEOUT_MILLIS), UiState.Loading)

    val myReservationsState: StateFlow<UiState<List<TableReservation>>> =
        repository.observeMyReservations(currentUserId)
            .toUiState("my_reservations")
            .stateIn(viewModelScope, SharingStarted.WhileSubscribed(STOP_TIMEOUT_MILLIS), UiState.Loading)

    // Admin-only streams gated behind isAdminUnlocked to avoid PERMISSION_DENIED on customer sessions
    val allOrdersState: StateFlow<UiState<List<RestaurantOrder>>> = _isAdminUnlocked
        .flatMapLatest { unlocked ->
            if (unlocked) repository.observeAllOrders().toUiState("all_orders")
            else flowOf(UiState.Success(emptyList()))
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(STOP_TIMEOUT_MILLIS), UiState.Loading)

    val allReservationsState: StateFlow<UiState<List<TableReservation>>> = _isAdminUnlocked
        .flatMapLatest { unlocked ->
            if (unlocked) repository.observeAllReservations().toUiState("all_reservations")
            else flowOf(UiState.Success(emptyList()))
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(STOP_TIMEOUT_MILLIS), UiState.Loading)

    val allCustomersState: StateFlow<UiState<List<UserProfile>>> = _isAdminUnlocked
        .flatMapLatest { unlocked ->
            if (unlocked) repository.observeAllCustomers().toUiState("all_customers")
            else flowOf(UiState.Success(emptyList()))
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(STOP_TIMEOUT_MILLIS), UiState.Loading)

    val staffState: StateFlow<UiState<List<StaffMember>>> = _isAdminUnlocked
        .flatMapLatest { unlocked ->
            if (unlocked) repository.observeStaff().map { it.ifEmpty { SampleData.initialStaff } }.toUiState("staff")
            else flowOf(UiState.Success(emptyList()))
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(STOP_TIMEOUT_MILLIS), UiState.Loading)

    val menuVersionsState: StateFlow<UiState<List<MenuVersion>>> = _isAdminUnlocked
        .flatMapLatest { unlocked ->
            if (unlocked) repository.observeMenuVersions().toUiState("menu_versions")
            else flowOf(UiState.Success(emptyList()))
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(STOP_TIMEOUT_MILLIS), UiState.Loading)

    val contactMessagesState: StateFlow<UiState<List<ContactMessage>>> = _isAdminUnlocked
        .flatMapLatest { unlocked ->
            if (unlocked) repository.observeContactMessages().toUiState("contact_messages")
            else flowOf(UiState.Success(emptyList()))
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(STOP_TIMEOUT_MILLIS), UiState.Loading)

    init {
        viewModelScope.launch {
            _isAdminEligible.value = repository.checkIsAdmin(currentUserId)
        }
    }

    fun clearSnackbar() {
        _snackbarMessage.value = null
    }

    fun showMessage(msg: String) {
        _snackbarMessage.value = msg
    }

    // --- CART ACTIONS ---

    fun addToCart(item: MenuItem) {
        if (!item.available) {
            showMessage("${item.name} is currently sold out.")
            return
        }
        _cart.update { current ->
            val existing = current[item.id]
            val nextQty = (existing?.quantity ?: 0) + 1
            current + (item.id to CartEntry(item, nextQty))
        }
        showMessage("Added ${item.name} to cart")
    }

    fun decrementCartItem(itemId: String) {
        _cart.update { current ->
            val existing = current[itemId] ?: return@update current
            if (existing.quantity <= 1) current - itemId
            else current + (itemId to existing.copy(quantity = existing.quantity - 1))
        }
    }

    fun removeFromCart(itemId: String) {
        _cart.update { it - itemId }
    }

    fun clearCart() {
        _cart.value = emptyMap()
    }

    fun reorderPastOrder(order: RestaurantOrder, availableMenu: List<MenuItem>) {
        val updated = _cart.value.toMutableMap()
        var addedCount = 0
        order.lineItems.forEach { line ->
            val matched = availableMenu.firstOrNull { it.id == line.itemId || it.name == line.name }
            if (matched != null && matched.available) {
                val cur = updated[matched.id]?.quantity ?: 0
                updated[matched.id] = CartEntry(matched, cur + line.qty.toInt().coerceAtLeast(1))
                addedCount++
            }
        }
        _cart.value = updated
        showMessage(
            if (addedCount > 0) "Added $addedCount items from your past order to cart"
            else "Selected items are currently unavailable"
        )
    }

    // --- CUSTOMER ACTIONS ---

    fun saveCustomerProfile(displayName: String, phone: String, address: String) {
        viewModelScope.launch {
            val res = repository.ensureOrSaveUserProfile(displayName, phone, address)
            showMessage(
                if (res.isSuccess) "Customer profile saved"
                else res.exceptionOrNull()?.localizedMessage ?: "Failed to save profile"
            )
        }
    }

    fun placeOrder(
        customerName: String,
        customerPhone: String,
        deliveryAddress: String,
        orderType: String,
        tableNumber: String,
        paymentMethod: String,
        useLoyaltyDiscount: Boolean,
        notes: String,
        onSuccess: (String) -> Unit
    ) {
        val entries = _cart.value.values.toList()
        if (entries.isEmpty()) {
            showMessage("Your cart is empty")
            return
        }
        val profile = restaurantProfile.value
        if (!profile.acceptingOnlineOrders) {
            showMessage("Online ordering is currently paused by the restaurant")
            return
        }
        val subtotal = entries.sumOf { it.item.price * it.quantity }
        val taxAmount = kotlin.math.round(subtotal * (profile.taxRatePercent / 100.0))
        val deliveryFee = if (orderType == "Delivery") profile.deliveryFee else 0.0
        val earnedPoints = userProfile.value?.loyaltyPoints ?: 0L
        val discount = if (useLoyaltyDiscount && earnedPoints >= 50L) {
            minOf(50.0, subtotal * 0.25)
        } else 0.0
        val total = (subtotal + taxAmount + deliveryFee - discount).coerceAtLeast(0.0)

        viewModelScope.launch {
            repository.ensureOrSaveUserProfile(customerName, customerPhone, deliveryAddress)
            val result = repository.placeOrder(
                customerName = customerName,
                customerPhone = customerPhone,
                deliveryAddress = if (orderType == "Delivery") deliveryAddress else "$orderType Counter",
                orderType = orderType,
                tableNumber = tableNumber,
                cart = entries,
                subtotal = subtotal,
                taxAmount = taxAmount,
                deliveryFee = deliveryFee,
                discountAmount = discount,
                totalAmount = total,
                paymentMethod = paymentMethod,
                notes = notes
            )
            result.onSuccess { orderId ->
                clearCart()
                showMessage("Order #${orderId.take(6).uppercase()} placed!")
                onSuccess(orderId)
            }.onFailure { err ->
                showMessage(err.localizedMessage ?: "Unable to place order")
            }
        }
    }

    fun cancelOrder(orderId: String) {
        viewModelScope.launch {
            val res = repository.cancelMyOrder(orderId)
            showMessage(if (res.isSuccess) "Order cancelled" else "Cannot cancel this order")
        }
    }

    fun createReservation(
        guestName: String,
        guestPhone: String,
        guestCount: Long,
        reservationDate: String,
        timeSlot: String,
        seatingPreference: String,
        specialRequest: String,
        onSuccess: () -> Unit
    ) {
        if (!restaurantProfile.value.acceptingReservations) {
            showMessage("Table reservations are currently paused")
            return
        }
        viewModelScope.launch {
            val res = repository.createReservation(
                guestName = guestName,
                guestPhone = guestPhone,
                guestCount = guestCount,
                reservationDate = reservationDate,
                timeSlot = timeSlot,
                seatingPreference = seatingPreference,
                specialRequest = specialRequest
            )
            res.onSuccess {
                showMessage("Table reservation requested! Check status in Reservations.")
                onSuccess()
            }.onFailure {
                showMessage(it.localizedMessage ?: "Failed to request reservation")
            }
        }
    }

    fun cancelReservation(reservationId: String) {
        viewModelScope.launch {
            val res = repository.cancelMyReservation(reservationId)
            showMessage(if (res.isSuccess) "Reservation cancelled" else "Failed to cancel reservation")
        }
    }

    fun submitContactMessage(
        senderName: String,
        senderPhone: String,
        subject: String,
        message: String,
        onSuccess: () -> Unit
    ) {
        viewModelScope.launch {
            val res = repository.submitContactMessage(senderName, senderPhone, subject, message)
            res.onSuccess {
                showMessage("Thank you! Your message has been sent to Lajij Bakkery.")
                onSuccess()
            }.onFailure {
                showMessage(it.localizedMessage ?: "Failed to send message")
            }
        }
    }

    // --- ADMIN ACTIONS ---

    fun unlockAdmin(passcode: String): Boolean {
        if (!_isAdminEligible.value) {
            showMessage("This Google account ($currentUserEmail) is not registered as an administrator.")
            return false
        }
        val expected = restaurantProfile.value.adminPasscode.ifBlank { "2026" }
        return if (passcode.trim() == expected) {
            _isAdminUnlocked.value = true
            viewModelScope.launch {
                repository.seedAdminSampleDataIfEmpty()
            }
            true
        } else {
            showMessage("Incorrect admin passcode")
            false
        }
    }

    fun lockAdmin() {
        _isAdminUnlocked.value = false
    }

    fun updateRestaurantProfile(profile: RestaurantProfile) {
        viewModelScope.launch {
            val res = repository.updateRestaurantProfile(profile)
            showMessage(
                if (res.isSuccess) "Restaurant profile & settings saved"
                else res.exceptionOrNull()?.localizedMessage ?: "Failed to update profile"
            )
        }
    }

    fun updateRestaurantLogo(base64Logo: String) {
        val updated = restaurantProfile.value.copy(logoBase64 = base64Logo)
        updateRestaurantProfile(updated)
    }

    fun saveMenuItem(item: MenuItem) {
        viewModelScope.launch {
            val res = repository.saveMenuItem(item)
            showMessage(
                if (res.isSuccess) "${item.name} saved to live menu"
                else res.exceptionOrNull()?.localizedMessage ?: "Failed to save menu item"
            )
        }
    }

    fun deleteMenuItem(item: MenuItem) {
        viewModelScope.launch {
            val res = repository.deleteMenuItem(item.id)
            showMessage(
                if (res.isSuccess) "Removed ${item.name}"
                else res.exceptionOrNull()?.localizedMessage ?: "Failed to delete item"
            )
        }
    }

    fun bulkAdjustPrices(percentDelta: Double) {
        val current = (menuState.value as? UiState.Success)?.data ?: return
        viewModelScope.launch {
            val res = repository.bulkAdjustPrices(current, percentDelta)
            showMessage(
                if (res.isSuccess) "Adjusted menu prices by ${percentDelta.toInt()}%"
                else res.exceptionOrNull()?.localizedMessage ?: "Bulk price update failed"
            )
        }
    }

    fun setImportedDrafts(drafts: List<ImportedMenuDraft>, sourceType: String, fileName: String) {
        _importedMenuDrafts.value = drafts
        _importedFileMeta.value = sourceType to fileName
    }

    fun updateImportedDraft(updated: ImportedMenuDraft) {
        _importedMenuDrafts.update { list ->
            list.map { if (it.tempId == updated.tempId) updated else it }
        }
    }

    fun clearImportedDrafts() {
        _importedMenuDrafts.value = emptyList()
        _importedFileMeta.value = null
    }

    fun publishImportedDrafts(versionLabel: String) {
        val drafts = _importedMenuDrafts.value
        val meta = _importedFileMeta.value ?: ("CSV" to "imported_menu.csv")
        val current = (menuState.value as? UiState.Success)?.data ?: emptyList()
        viewModelScope.launch {
            val res = repository.publishImportedMenu(
                drafts = drafts,
                sourceType = meta.first,
                fileName = meta.second,
                versionLabel = versionLabel,
                currentItems = current
            )
            res.onSuccess {
                clearImportedDrafts()
                showMessage("Published imported menu & recorded version history")
            }.onFailure {
                showMessage(it.localizedMessage ?: "Failed to publish imported menu")
            }
        }
    }

    fun createManualMenuSnapshot(versionLabel: String, notes: String) {
        val current = (menuState.value as? UiState.Success)?.data ?: emptyList()
        viewModelScope.launch {
            val res = repository.saveMenuVersionSnapshot(
                versionLabel = versionLabel,
                sourceType = "Manual Snapshot",
                fileName = "live_menu_snapshot",
                notes = notes,
                items = current
            )
            showMessage(if (res.isSuccess) "Saved menu version $versionLabel" else "Failed to save version")
        }
    }

    fun restoreMenuVersion(version: MenuVersion) {
        val current = (menuState.value as? UiState.Success)?.data ?: emptyList()
        viewModelScope.launch {
            val res = repository.restoreMenuVersion(version, current)
            showMessage(
                if (res.isSuccess) "Restored menu to ${version.versionLabel}"
                else res.exceptionOrNull()?.localizedMessage ?: "Restore failed"
            )
        }
    }

    fun updateOrderAdmin(orderId: String, status: String, paymentStatus: String, waiterName: String) {
        viewModelScope.launch {
            val res = repository.updateOrderAdmin(orderId, status, paymentStatus, waiterName)
            showMessage(if (res.isSuccess) "Order updated ($status)" else "Failed to update order")
        }
    }

    fun updateReservationAdmin(reservationId: String, status: String, tableAssigned: String) {
        viewModelScope.launch {
            val res = repository.updateReservationAdmin(reservationId, status, tableAssigned)
            showMessage(if (res.isSuccess) "Reservation updated ($status)" else "Failed to update reservation")
        }
    }

    fun saveStaffMember(member: StaffMember) {
        viewModelScope.launch {
            val res = repository.saveStaffMember(member)
            showMessage(if (res.isSuccess) "Saved ${member.name}" else "Failed to save staff member")
        }
    }

    fun deleteStaffMember(member: StaffMember) {
        viewModelScope.launch {
            val res = repository.deleteStaffMember(member.id)
            showMessage(if (res.isSuccess) "Removed ${member.name}" else "Failed to remove staff member")
        }
    }

    fun updateCustomerLoyalty(customer: UserProfile, pointsDelta: Long, newTier: String) {
        viewModelScope.launch {
            val nextPoints = (customer.loyaltyPoints + pointsDelta).coerceAtLeast(0L)
            val res = repository.updateCustomerLoyalty(customer.userId, nextPoints, newTier)
            showMessage(
                if (res.isSuccess) "Updated ${customer.displayName} loyalty ($nextPoints pts • $newTier)"
                else "Failed to update loyalty"
            )
        }
    }

    fun markContactReplied(messageId: String) {
        viewModelScope.launch {
            val res = repository.markContactMessageReplied(messageId)
            showMessage(if (res.isSuccess) "Marked inquiry as Replied" else "Failed to update inquiry")
        }
    }

    private fun <T> Flow<T>.toUiState(streamName: String): Flow<UiState<T>> =
        this.map<T, UiState<T>> { UiState.Success(it) }
            .catch { error ->
                val msg = unwrapOrThrow(error, streamName)
                emit(UiState.Error(msg))
            }

    private fun unwrapOrThrow(error: Throwable, streamName: String): String {
        val firestoreError = generateSequence(error) { it.cause }
            .filterIsInstance<FirebaseFirestoreException>()
            .firstOrNull()
        if (firestoreError == null && error is CancellationException) throw error
        val rootError = firestoreError ?: error
        Log.w(TAG, "Error observing $streamName", rootError)
        return rootError.localizedMessage ?: "Failed to load $streamName"
    }

    private companion object {
        const val TAG = "LajijVM"
        const val STOP_TIMEOUT_MILLIS = 5000L
    }
}
