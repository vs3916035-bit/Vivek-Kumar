package com.example.data

import android.content.Context
import android.util.Log
import com.example.R
import com.google.firebase.Firebase
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.auth
import com.google.firebase.firestore.DocumentSnapshot
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.FirebaseFirestoreException
import com.google.firebase.firestore.snapshots
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.emitAll
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.tasks.await
import java.util.UUID

class LajijRepository(
    private val db: FirebaseFirestore,
    private val auth: FirebaseAuth = Firebase.auth
) {
    constructor(context: Context) : this(
        FirebaseFirestore.getInstance(
            context.applicationContext.getString(R.string.firestore_database_id)
        )
    )

    private fun requireUserId(): String {
        return auth.currentUser?.uid
            ?: throw IllegalStateException("User must be signed in with Google before accessing Firestore.")
    }

    fun isBootstrapAdminEmail(): Boolean {
        val user = auth.currentUser ?: return false
        return user.isEmailVerified && user.email == BOOTSTRAP_ADMIN_EMAIL
    }

    suspend fun checkIsAdmin(userId: String): Boolean {
        if (isBootstrapAdminEmail()) return true
        return try {
            val doc = db.collection("admins").document(userId).get().await()
            doc.exists()
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.GET, "admins/$userId")
            false
        }
    }

    fun observeRestaurantProfile(): Flow<RestaurantProfile> = flow {
        requireUserId()
        val path = "restaurant_profile/main"
        emitAll(
            db.collection("restaurant_profile").document("main")
                .snapshots()
                .map { snap ->
                    if (snap.exists()) {
                        snap.toObject(
                            RestaurantProfile::class.java,
                            DocumentSnapshot.ServerTimestampBehavior.ESTIMATE
                        ) ?: SampleData.defaultProfile
                    } else {
                        SampleData.defaultProfile
                    }
                }
                .catch { error ->
                    logStreamError(error, OperationType.GET, path)
                    throw error
                }
        )
    }

    fun observeMenuItems(): Flow<List<MenuItem>> = flow {
        requireUserId()
        val path = "menu_items"
        emitAll(
            db.collection(path)
                .snapshots()
                .map { snap ->
                    val list = snap.toObjects(
                        MenuItem::class.java,
                        DocumentSnapshot.ServerTimestampBehavior.ESTIMATE
                    )
                    list.ifEmpty { SampleData.initialMenuItems }
                }
                .catch { error ->
                    logStreamError(error, OperationType.LIST, path)
                    throw error
                }
        )
    }

    fun observeUserProfile(userId: String): Flow<UserProfile?> = flow {
        requireUserId()
        val path = "users/$userId"
        emitAll(
            db.collection("users").document(userId)
                .snapshots()
                .map { snap ->
                    if (snap.exists()) {
                        snap.toObject(
                            UserProfile::class.java,
                            DocumentSnapshot.ServerTimestampBehavior.ESTIMATE
                        )
                    } else null
                }
                .catch { error ->
                    logStreamError(error, OperationType.GET, path)
                    throw error
                }
        )
    }

    fun observeMyOrders(userId: String): Flow<List<RestaurantOrder>> = flow {
        requireUserId()
        val path = "orders"
        emitAll(
            db.collection(path)
                .whereEqualTo("userId", userId)
                .snapshots()
                .map { snap ->
                    snap.toObjects(
                        RestaurantOrder::class.java,
                        DocumentSnapshot.ServerTimestampBehavior.ESTIMATE
                    ).sortedByDescending { it.createdAt?.seconds ?: 0L }
                }
                .catch { error ->
                    logStreamError(error, OperationType.LIST, path)
                    throw error
                }
        )
    }

    fun observeMyReservations(userId: String): Flow<List<TableReservation>> = flow {
        requireUserId()
        val path = "reservations"
        emitAll(
            db.collection(path)
                .whereEqualTo("userId", userId)
                .snapshots()
                .map { snap ->
                    snap.toObjects(
                        TableReservation::class.java,
                        DocumentSnapshot.ServerTimestampBehavior.ESTIMATE
                    ).sortedByDescending { it.createdAt?.seconds ?: 0L }
                }
                .catch { error ->
                    logStreamError(error, OperationType.LIST, path)
                    throw error
                }
        )
    }

    fun observeAllOrders(): Flow<List<RestaurantOrder>> = flow {
        requireUserId()
        val path = "orders"
        emitAll(
            db.collection(path)
                .snapshots()
                .map { snap ->
                    snap.toObjects(
                        RestaurantOrder::class.java,
                        DocumentSnapshot.ServerTimestampBehavior.ESTIMATE
                    ).sortedByDescending { it.createdAt?.seconds ?: 0L }
                }
                .catch { error ->
                    logStreamError(error, OperationType.LIST, path)
                    throw error
                }
        )
    }

    fun observeAllReservations(): Flow<List<TableReservation>> = flow {
        requireUserId()
        val path = "reservations"
        emitAll(
            db.collection(path)
                .snapshots()
                .map { snap ->
                    snap.toObjects(
                        TableReservation::class.java,
                        DocumentSnapshot.ServerTimestampBehavior.ESTIMATE
                    ).sortedByDescending { it.createdAt?.seconds ?: 0L }
                }
                .catch { error ->
                    logStreamError(error, OperationType.LIST, path)
                    throw error
                }
        )
    }

    fun observeAllCustomers(): Flow<List<UserProfile>> = flow {
        requireUserId()
        val path = "users"
        emitAll(
            db.collection(path)
                .snapshots()
                .map { snap ->
                    snap.toObjects(
                        UserProfile::class.java,
                        DocumentSnapshot.ServerTimestampBehavior.ESTIMATE
                    ).sortedByDescending { it.loyaltyPoints }
                }
                .catch { error ->
                    logStreamError(error, OperationType.LIST, path)
                    throw error
                }
        )
    }

    fun observeStaff(): Flow<List<StaffMember>> = flow {
        requireUserId()
        val path = "staff"
        emitAll(
            db.collection(path)
                .snapshots()
                .map { snap ->
                    snap.toObjects(
                        StaffMember::class.java,
                        DocumentSnapshot.ServerTimestampBehavior.ESTIMATE
                    ).sortedBy { it.name }
                }
                .catch { error ->
                    logStreamError(error, OperationType.LIST, path)
                    throw error
                }
        )
    }

    fun observeMenuVersions(): Flow<List<MenuVersion>> = flow {
        requireUserId()
        val path = "menu_versions"
        emitAll(
            db.collection(path)
                .snapshots()
                .map { snap ->
                    snap.toObjects(
                        MenuVersion::class.java,
                        DocumentSnapshot.ServerTimestampBehavior.ESTIMATE
                    ).sortedByDescending { it.createdAt?.seconds ?: 0L }
                }
                .catch { error ->
                    logStreamError(error, OperationType.LIST, path)
                    throw error
                }
        )
    }

    fun observeContactMessages(): Flow<List<ContactMessage>> = flow {
        requireUserId()
        val path = "contact_messages"
        emitAll(
            db.collection(path)
                .snapshots()
                .map { snap ->
                    snap.toObjects(
                        ContactMessage::class.java,
                        DocumentSnapshot.ServerTimestampBehavior.ESTIMATE
                    ).sortedByDescending { it.createdAt?.seconds ?: 0L }
                }
                .catch { error ->
                    logStreamError(error, OperationType.LIST, path)
                    throw error
                }
        )
    }

    // --- CUSTOMER MUTATIONS ---

    suspend fun ensureOrSaveUserProfile(
        displayName: String,
        phone: String,
        address: String
    ): Result<Unit> {
        val uid = auth.currentUser?.uid
        val path = "users/${uid ?: "unauthenticated"}"
        return try {
            val activeUid = requireUserId()
            val user = auth.currentUser!!
            val safeName = displayName.trim().ifBlank { user.displayName ?: "Valued Guest" }.take(80)
            val safePhone = phone.trim().take(25)
            val safeAddress = address.trim().take(240)
            val docRef = db.collection("users").document(activeUid)
            val existing = docRef.get().await()
            if (!existing.exists()) {
                val payload = mapOf(
                    "userId" to activeUid,
                    "displayName" to safeName,
                    "email" to (user.email ?: "").take(120),
                    "phone" to safePhone,
                    "address" to safeAddress,
                    "loyaltyPoints" to 0L,
                    "loyaltyTier" to "Bronze",
                    "totalOrders" to 0L,
                    "totalSpent" to 0.0,
                    "createdAt" to FieldValue.serverTimestamp(),
                    "updatedAt" to FieldValue.serverTimestamp()
                )
                docRef.set(payload).await()
            } else {
                docRef.update(
                    mapOf(
                        "displayName" to safeName,
                        "phone" to safePhone,
                        "address" to safeAddress,
                        "updatedAt" to FieldValue.serverTimestamp()
                    )
                ).await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.WRITE, path)
            Result.failure(e)
        }
    }

    suspend fun placeOrder(
        customerName: String,
        customerPhone: String,
        deliveryAddress: String,
        orderType: String,
        tableNumber: String,
        cart: List<CartEntry>,
        subtotal: Double,
        taxAmount: Double,
        deliveryFee: Double,
        discountAmount: Double,
        totalAmount: Double,
        paymentMethod: String,
        notes: String
    ): Result<String> {
        val path = "orders"
        return try {
            val uid = requireUserId()
            require(cart.isNotEmpty()) { "Cart cannot be empty" }
            require(customerPhone.trim().length >= 6) { "Valid phone number required" }
            val docRef = db.collection(path).document()
            val summary = cart.joinToString(", ") { "${it.quantity}x ${it.item.name}" }.take(500)
            val totalCount = cart.sumOf { it.quantity }.toLong().coerceAtLeast(1L)
            val lineItemsPayload = cart.take(30).map {
                OrderLineItem(
                    itemId = it.item.id,
                    name = it.item.name,
                    price = it.item.price,
                    qty = it.quantity.toLong()
                ).toMap()
            }
            val payload = mapOf(
                "userId" to uid,
                "customerName" to customerName.trim().ifBlank { "Guest" }.take(80),
                "customerPhone" to customerPhone.trim().take(25),
                "deliveryAddress" to deliveryAddress.trim().take(240),
                "orderType" to orderType,
                "tableNumber" to tableNumber.trim().take(20),
                "itemsSummary" to summary,
                "itemsCount" to totalCount,
                "lineItems" to lineItemsPayload,
                "subtotal" to subtotal,
                "taxAmount" to taxAmount,
                "deliveryFee" to deliveryFee,
                "discountAmount" to discountAmount,
                "totalAmount" to totalAmount,
                "paymentMethod" to paymentMethod.take(50),
                "paymentStatus" to "Pending",
                "status" to "Placed",
                "assignedWaiterName" to "",
                "notes" to notes.trim().take(300),
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            )
            docRef.set(payload).await()
            Result.success(docRef.id)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.CREATE, path)
            Result.failure(e)
        }
    }

    suspend fun cancelMyOrder(orderId: String): Result<Unit> {
        val path = "orders/$orderId"
        return try {
            requireUserId()
            db.collection("orders").document(orderId).update(
                mapOf(
                    "status" to "Cancelled",
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, path)
            Result.failure(e)
        }
    }

    suspend fun createReservation(
        guestName: String,
        guestPhone: String,
        guestCount: Long,
        reservationDate: String,
        timeSlot: String,
        seatingPreference: String,
        specialRequest: String
    ): Result<String> {
        val path = "reservations"
        return try {
            val uid = requireUserId()
            require(guestName.trim().isNotEmpty()) { "Guest name is required" }
            require(guestPhone.trim().length >= 6) { "Valid phone number is required" }
            val docRef = db.collection(path).document()
            val payload = mapOf(
                "userId" to uid,
                "guestName" to guestName.trim().take(80),
                "guestPhone" to guestPhone.trim().take(25),
                "guestCount" to guestCount.coerceIn(1L, 40L),
                "reservationDate" to reservationDate.trim().take(30),
                "timeSlot" to timeSlot.trim().take(30),
                "seatingPreference" to seatingPreference.trim().take(40),
                "specialRequest" to specialRequest.trim().take(300),
                "tableAssigned" to "",
                "status" to "Requested",
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            )
            docRef.set(payload).await()
            Result.success(docRef.id)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.CREATE, path)
            Result.failure(e)
        }
    }

    suspend fun cancelMyReservation(reservationId: String): Result<Unit> {
        val path = "reservations/$reservationId"
        return try {
            requireUserId()
            db.collection("reservations").document(reservationId).update(
                mapOf(
                    "status" to "Cancelled",
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, path)
            Result.failure(e)
        }
    }

    suspend fun submitContactMessage(
        senderName: String,
        senderPhone: String,
        subject: String,
        message: String
    ): Result<Unit> {
        val path = "contact_messages"
        return try {
            val uid = requireUserId()
            val email = auth.currentUser?.email ?: ""
            require(subject.trim().length >= 2) { "Subject must be at least 2 characters" }
            require(message.trim().length >= 3) { "Message must be at least 3 characters" }
            val docRef = db.collection(path).document()
            val payload = mapOf(
                "userId" to uid,
                "senderName" to senderName.trim().ifBlank { "Guest" }.take(80),
                "senderEmail" to email.take(120),
                "senderPhone" to senderPhone.trim().take(25),
                "subject" to subject.trim().take(120),
                "message" to message.trim().take(1000),
                "status" to "New",
                "createdAt" to FieldValue.serverTimestamp()
            )
            docRef.set(payload).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.CREATE, path)
            Result.failure(e)
        }
    }

    // --- ADMIN MUTATIONS ---

    suspend fun seedAdminSampleDataIfEmpty(): Result<Unit> {
        return try {
            requireUserId()
            val profileRef = db.collection("restaurant_profile").document("main")
            if (!profileRef.get().await().exists()) {
                profileRef.set(SampleData.defaultProfile.toWriteMap()).await()
            }
            val menuSnap = db.collection("menu_items").limit(1).get().await()
            if (menuSnap.isEmpty) {
                val batch = db.batch()
                SampleData.initialMenuItems.forEach { item ->
                    val ref = db.collection("menu_items").document()
                    batch.set(ref, item.toCreateMap())
                }
                batch.commit().await()
            }
            val staffSnap = db.collection("staff").limit(1).get().await()
            if (staffSnap.isEmpty) {
                val batch = db.batch()
                SampleData.initialStaff.forEach { member ->
                    val ref = db.collection("staff").document()
                    batch.set(
                        ref,
                        mapOf(
                            "name" to member.name,
                            "role" to member.role,
                            "phone" to member.phone,
                            "shift" to member.shift,
                            "assignedTables" to member.assignedTables,
                            "active" to member.active,
                            "salaryMonthly" to member.salaryMonthly,
                            "joinedDate" to member.joinedDate,
                            "createdAt" to FieldValue.serverTimestamp(),
                            "updatedAt" to FieldValue.serverTimestamp()
                        )
                    )
                }
                batch.commit().await()
            }
            val versionSnap = db.collection("menu_versions").limit(1).get().await()
            if (versionSnap.isEmpty) {
                saveMenuVersionSnapshot(
                    versionLabel = "v1.0 Heritage Launch",
                    sourceType = "Initial Catalog",
                    fileName = "lajij_launch_menu.csv",
                    notes = "Initial Dumraon bakery & Indian kitchen menu",
                    items = SampleData.initialMenuItems
                )
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.WRITE, "seed_admin_data")
            Result.failure(e)
        }
    }

    suspend fun updateRestaurantProfile(profile: RestaurantProfile): Result<Unit> {
        val path = "restaurant_profile/main"
        return try {
            requireUserId()
            db.collection("restaurant_profile").document("main")
                .set(profile.toWriteMap())
                .await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, path)
            Result.failure(e)
        }
    }

    suspend fun saveMenuItem(item: MenuItem): Result<Unit> {
        val isNew = item.id.isBlank() || item.id.startsWith("sample_")
        val docRef = if (isNew) db.collection("menu_items").document()
        else db.collection("menu_items").document(item.id)
        return try {
            requireUserId()
            if (isNew) {
                docRef.set(item.toCreateMap()).await()
            } else {
                docRef.update(item.toUpdateMap()).await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(
                e,
                if (isNew) OperationType.CREATE else OperationType.UPDATE,
                docRef.path
            )
            Result.failure(e)
        }
    }

    suspend fun deleteMenuItem(itemId: String): Result<Unit> {
        val path = "menu_items/$itemId"
        return try {
            requireUserId()
            if (!itemId.startsWith("sample_")) {
                db.collection("menu_items").document(itemId).delete().await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.DELETE, path)
            Result.failure(e)
        }
    }

    suspend fun bulkAdjustPrices(items: List<MenuItem>, percentDelta: Double): Result<Unit> {
        return try {
            requireUserId()
            val multiplier = 1.0 + (percentDelta / 100.0)
            val realItems = items.filter { !it.id.startsWith("sample_") }
            if (realItems.isEmpty()) {
                seedAdminSampleDataIfEmpty()
                return Result.success(Unit)
            }
            val batch = db.batch()
            realItems.take(400).forEach { item ->
                val updatedPrice = kotlin.math.round((item.price * multiplier).coerceIn(10.0, 50000.0))
                val ref = db.collection("menu_items").document(item.id)
                batch.update(
                    ref,
                    mapOf(
                        "price" to updatedPrice,
                        "updatedAt" to FieldValue.serverTimestamp()
                    )
                )
            }
            batch.commit().await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, "menu_items")
            Result.failure(e)
        }
    }

    suspend fun publishImportedMenu(
        drafts: List<ImportedMenuDraft>,
        sourceType: String,
        fileName: String,
        versionLabel: String,
        currentItems: List<MenuItem>
    ): Result<Unit> {
        return try {
            requireUserId()
            val selected = drafts.filter { it.selected }
            require(selected.isNotEmpty()) { "Select at least one item to publish." }
            val batch = db.batch()
            val newMenuItems = selected.map { draft ->
                val ref = db.collection("menu_items").document()
                val menuItem = MenuItem(
                    id = ref.id,
                    name = draft.name,
                    hindiName = draft.hindiName,
                    category = draft.category,
                    description = draft.description,
                    price = draft.price,
                    imageKey = when (draft.category) {
                        "Cakes & Pastries", "Artisanal Bakery" -> "img_pastry_platter"
                        "Beverages" -> "img_hero_bakkery"
                        else -> "img_indian_feast"
                    },
                    veg = draft.veg,
                    available = true,
                    popular = false,
                    prepTimeMinutes = draft.prepTimeMinutes,
                    spiceLevel = draft.spiceLevel
                )
                batch.set(ref, menuItem.toCreateMap())
                menuItem
            }
            batch.commit().await()
            val combined = currentItems.filter { !it.id.startsWith("sample_") } + newMenuItems
            saveMenuVersionSnapshot(
                versionLabel = versionLabel.ifBlank { "v${System.currentTimeMillis() % 1000} Import" },
                sourceType = sourceType,
                fileName = fileName,
                notes = "Published ${selected.size} imported items from $sourceType",
                items = combined
            )
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.WRITE, "menu_items/import")
            Result.failure(e)
        }
    }

    suspend fun saveMenuVersionSnapshot(
        versionLabel: String,
        sourceType: String,
        fileName: String,
        notes: String,
        items: List<MenuItem>
    ): Result<Unit> {
        val path = "menu_versions"
        return try {
            requireUserId()
            val publisher = auth.currentUser?.email ?: "Admin"
            val snapshots = items.take(100).map {
                MenuSnapshotItem(
                    name = it.name,
                    hindiName = it.hindiName,
                    category = it.category,
                    description = it.description,
                    price = it.price,
                    veg = it.veg,
                    prepTimeMinutes = it.prepTimeMinutes,
                    spiceLevel = it.spiceLevel,
                    imageKey = it.imageKey
                ).toMap()
            }
            val docRef = db.collection(path).document()
            docRef.set(
                mapOf(
                    "versionLabel" to versionLabel.trim().take(60),
                    "sourceType" to sourceType.trim().take(40),
                    "fileName" to fileName.trim().take(120),
                    "itemCount" to items.size.toLong(),
                    "notes" to notes.trim().take(300),
                    "publishedBy" to publisher.take(120),
                    "snapshotItems" to snapshots,
                    "createdAt" to FieldValue.serverTimestamp()
                )
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.CREATE, path)
            Result.failure(e)
        }
    }

    suspend fun restoreMenuVersion(version: MenuVersion, currentItems: List<MenuItem>): Result<Unit> {
        return try {
            requireUserId()
            val batch = db.batch()
            currentItems.filter { !it.id.startsWith("sample_") }.take(200).forEach { existing ->
                batch.delete(db.collection("menu_items").document(existing.id))
            }
            version.snapshotItems.take(100).forEach { snap ->
                val ref = db.collection("menu_items").document()
                val restored = MenuItem(
                    name = snap.name,
                    hindiName = snap.hindiName,
                    category = snap.category,
                    description = snap.description,
                    price = snap.price,
                    imageKey = snap.imageKey,
                    veg = snap.veg,
                    available = true,
                    popular = false,
                    prepTimeMinutes = snap.prepTimeMinutes,
                    spiceLevel = snap.spiceLevel
                )
                batch.set(ref, restored.toCreateMap())
            }
            batch.commit().await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.WRITE, "menu_items/restore")
            Result.failure(e)
        }
    }

    suspend fun updateOrderAdmin(
        orderId: String,
        status: String,
        paymentStatus: String,
        assignedWaiterName: String
    ): Result<Unit> {
        val path = "orders/$orderId"
        return try {
            requireUserId()
            db.collection("orders").document(orderId).update(
                mapOf(
                    "status" to status,
                    "paymentStatus" to paymentStatus,
                    "assignedWaiterName" to assignedWaiterName.trim().take(80),
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, path)
            Result.failure(e)
        }
    }

    suspend fun updateReservationAdmin(
        reservationId: String,
        status: String,
        tableAssigned: String
    ): Result<Unit> {
        val path = "reservations/$reservationId"
        return try {
            requireUserId()
            db.collection("reservations").document(reservationId).update(
                mapOf(
                    "status" to status,
                    "tableAssigned" to tableAssigned.trim().take(30),
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, path)
            Result.failure(e)
        }
    }

    suspend fun saveStaffMember(member: StaffMember): Result<Unit> {
        val isNew = member.id.isBlank() || member.id.startsWith("staff_")
        val docRef = if (isNew) db.collection("staff").document()
        else db.collection("staff").document(member.id)
        return try {
            requireUserId()
            if (isNew) {
                docRef.set(
                    mapOf(
                        "name" to member.name.trim().take(80),
                        "role" to member.role.trim().take(40),
                        "phone" to member.phone.trim().take(25),
                        "shift" to member.shift.trim().take(30),
                        "assignedTables" to member.assignedTables.trim().take(60),
                        "active" to member.active,
                        "salaryMonthly" to member.salaryMonthly,
                        "joinedDate" to member.joinedDate.trim().take(30),
                        "createdAt" to FieldValue.serverTimestamp(),
                        "updatedAt" to FieldValue.serverTimestamp()
                    )
                ).await()
            } else {
                docRef.update(
                    mapOf(
                        "name" to member.name.trim().take(80),
                        "role" to member.role.trim().take(40),
                        "phone" to member.phone.trim().take(25),
                        "shift" to member.shift.trim().take(30),
                        "assignedTables" to member.assignedTables.trim().take(60),
                        "active" to member.active,
                        "salaryMonthly" to member.salaryMonthly,
                        "joinedDate" to member.joinedDate.trim().take(30),
                        "updatedAt" to FieldValue.serverTimestamp()
                    )
                ).await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(
                e,
                if (isNew) OperationType.CREATE else OperationType.UPDATE,
                docRef.path
            )
            Result.failure(e)
        }
    }

    suspend fun deleteStaffMember(staffId: String): Result<Unit> {
        val path = "staff/$staffId"
        return try {
            requireUserId()
            if (!staffId.startsWith("staff_")) {
                db.collection("staff").document(staffId).delete().await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.DELETE, path)
            Result.failure(e)
        }
    }

    suspend fun updateCustomerLoyalty(
        customerUserId: String,
        loyaltyPoints: Long,
        loyaltyTier: String
    ): Result<Unit> {
        val path = "users/$customerUserId"
        return try {
            requireUserId()
            db.collection("users").document(customerUserId).update(
                mapOf(
                    "loyaltyPoints" to loyaltyPoints.coerceIn(0L, 1_000_000L),
                    "loyaltyTier" to loyaltyTier,
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, path)
            Result.failure(e)
        }
    }

    suspend fun markContactMessageReplied(messageId: String): Result<Unit> {
        val path = "contact_messages/$messageId"
        return try {
            requireUserId()
            db.collection("contact_messages").document(messageId).update(
                mapOf("status" to "Replied")
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, path)
            Result.failure(e)
        }
    }

    private fun logStreamError(error: Throwable, operationType: OperationType, path: String) {
        val firestoreError = generateSequence(error) { it.cause }
            .filterIsInstance<FirebaseFirestoreException>()
            .firstOrNull()
        if (firestoreError == null && error is CancellationException) return
        val ex = firestoreError ?: (error as? Exception) ?: return
        if (auth.currentUser != null) {
            handleFirestoreError(ex, operationType, path)
        } else {
            Log.w(TAG, "Stream closed while signed out: $path")
        }
    }

    companion object {
        private const val TAG = "LajijRepository"
        const val BOOTSTRAP_ADMIN_EMAIL = "vs3916035@gmail.com"
    }
}
