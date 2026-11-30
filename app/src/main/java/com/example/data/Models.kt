package com.example.data

import androidx.annotation.Keep
import com.google.firebase.Timestamp
import com.google.firebase.firestore.DocumentId
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.IgnoreExtraProperties
import com.google.firebase.firestore.ServerTimestamp

@Keep
@IgnoreExtraProperties
data class RestaurantProfile(
    @DocumentId val id: String = "main",
    val name: String = "LAJIJ BAKKERY",
    val hindiName: String = "लजीज बक्केरी",
    val tagline: String = "Artisanal Bakery, Wood-Fired Patisserie & Royal Indian Kitchen",
    val address: String = "H48R+WM2, SH 79, Dumraon, Bihar 802136, India",
    val plusCode: String = "H48R+WM2, SH 79",
    val phone: String = "+91 91234 56789",
    val email: String = "hello@lajijbakkery.in",
    val openingHours: String = "Daily: 7:30 AM – 10:30 PM",
    val logoBase64: String? = null,
    val gstNumber: String = "10AAACL8821K1Z5",
    val deliveryFee: Double = 25.0,
    val taxRatePercent: Double = 5.0,
    val minOrderAmount: Double = 149.0,
    val adminPasscode: String = "2026",
    val acceptingOnlineOrders: Boolean = true,
    val acceptingReservations: Boolean = true,
    val smsNotificationsReady: Boolean = false,
    val onlinePaymentsReady: Boolean = false,
    val qrOrderingReady: Boolean = false,
    val autoWaiterAssignReady: Boolean = false,
    val activeMenuVersion: String = "v1.0 Heritage Launch",
    @ServerTimestamp val updatedAt: Timestamp? = null
) {
    fun toWriteMap(): Map<String, Any> {
        val map = mutableMapOf<String, Any>(
            "name" to name.trim(),
            "hindiName" to hindiName.trim(),
            "tagline" to tagline.trim(),
            "address" to address.trim(),
            "plusCode" to plusCode.trim(),
            "phone" to phone.trim(),
            "email" to email.trim(),
            "openingHours" to openingHours.trim(),
            "gstNumber" to gstNumber.trim(),
            "deliveryFee" to deliveryFee,
            "taxRatePercent" to taxRatePercent,
            "minOrderAmount" to minOrderAmount,
            "adminPasscode" to adminPasscode.trim(),
            "acceptingOnlineOrders" to acceptingOnlineOrders,
            "acceptingReservations" to acceptingReservations,
            "smsNotificationsReady" to smsNotificationsReady,
            "onlinePaymentsReady" to onlinePaymentsReady,
            "qrOrderingReady" to qrOrderingReady,
            "autoWaiterAssignReady" to autoWaiterAssignReady,
            "activeMenuVersion" to activeMenuVersion.trim(),
            "updatedAt" to FieldValue.serverTimestamp()
        )
        if (!logoBase64.isNullOrBlank()) {
            map["logoBase64"] = logoBase64
        }
        return map
    }
}

@Keep
@IgnoreExtraProperties
data class MenuItem(
    @DocumentId val id: String = "",
    val name: String = "",
    val hindiName: String = "",
    val category: String = "Artisanal Bakery",
    val description: String = "",
    val price: Double = 0.0,
    val imageKey: String = "img_pastry_platter",
    val customImageBase64: String? = null,
    val veg: Boolean = true,
    val available: Boolean = true,
    val popular: Boolean = false,
    val prepTimeMinutes: Long = 15L,
    val spiceLevel: String = "Mild",
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
) {
    fun toCreateMap(): Map<String, Any> {
        val map = mutableMapOf<String, Any>(
            "name" to name.trim(),
            "hindiName" to hindiName.trim(),
            "category" to category.trim(),
            "description" to description.trim(),
            "price" to price,
            "imageKey" to imageKey,
            "veg" to veg,
            "available" to available,
            "popular" to popular,
            "prepTimeMinutes" to prepTimeMinutes,
            "spiceLevel" to spiceLevel.trim(),
            "createdAt" to FieldValue.serverTimestamp(),
            "updatedAt" to FieldValue.serverTimestamp()
        )
        if (!customImageBase64.isNullOrBlank()) {
            map["customImageBase64"] = customImageBase64
        }
        return map
    }

    fun toUpdateMap(): Map<String, Any> {
        val map = mutableMapOf<String, Any>(
            "name" to name.trim(),
            "hindiName" to hindiName.trim(),
            "category" to category.trim(),
            "description" to description.trim(),
            "price" to price,
            "imageKey" to imageKey,
            "veg" to veg,
            "available" to available,
            "popular" to popular,
            "prepTimeMinutes" to prepTimeMinutes,
            "spiceLevel" to spiceLevel.trim(),
            "updatedAt" to FieldValue.serverTimestamp()
        )
        if (!customImageBase64.isNullOrBlank()) {
            map["customImageBase64"] = customImageBase64
        }
        return map
    }
}

@Keep
@IgnoreExtraProperties
data class UserProfile(
    @DocumentId val id: String = "",
    val userId: String = "",
    val displayName: String = "",
    val email: String = "",
    val phone: String = "",
    val address: String = "",
    val loyaltyPoints: Long = 0L,
    val loyaltyTier: String = "Bronze",
    val totalOrders: Long = 0L,
    val totalSpent: Double = 0.0,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class OrderLineItem(
    val itemId: String = "",
    val name: String = "",
    val price: Double = 0.0,
    val qty: Long = 1L
) {
    fun toMap(): Map<String, Any> = mapOf(
        "itemId" to itemId,
        "name" to name,
        "price" to price,
        "qty" to qty
    )
}

@Keep
@IgnoreExtraProperties
data class RestaurantOrder(
    @DocumentId val id: String = "",
    val userId: String = "",
    val customerName: String = "",
    val customerPhone: String = "",
    val deliveryAddress: String = "",
    val orderType: String = "Delivery",
    val tableNumber: String = "",
    val itemsSummary: String = "",
    val itemsCount: Long = 0L,
    val lineItems: List<OrderLineItem> = emptyList(),
    val subtotal: Double = 0.0,
    val taxAmount: Double = 0.0,
    val deliveryFee: Double = 0.0,
    val discountAmount: Double = 0.0,
    val totalAmount: Double = 0.0,
    val paymentMethod: String = "Cash on Delivery",
    val paymentStatus: String = "Pending",
    val status: String = "Placed",
    val assignedWaiterName: String = "",
    val notes: String = "",
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class TableReservation(
    @DocumentId val id: String = "",
    val userId: String = "",
    val guestName: String = "",
    val guestPhone: String = "",
    val guestCount: Long = 2L,
    val reservationDate: String = "",
    val timeSlot: String = "",
    val seatingPreference: String = "Indoor Dining",
    val specialRequest: String = "",
    val tableAssigned: String = "",
    val status: String = "Requested",
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class StaffMember(
    @DocumentId val id: String = "",
    val name: String = "",
    val role: String = "Waiter",
    val phone: String = "",
    val shift: String = "Full Day",
    val assignedTables: String = "",
    val active: Boolean = true,
    val salaryMonthly: Double = 15000.0,
    val joinedDate: String = "2026-01-15",
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class MenuSnapshotItem(
    val name: String = "",
    val hindiName: String = "",
    val category: String = "",
    val description: String = "",
    val price: Double = 0.0,
    val veg: Boolean = true,
    val prepTimeMinutes: Long = 15L,
    val spiceLevel: String = "Mild",
    val imageKey: String = "img_pastry_platter"
) {
    fun toMap(): Map<String, Any> = mapOf(
        "name" to name,
        "hindiName" to hindiName,
        "category" to category,
        "description" to description,
        "price" to price,
        "veg" to veg,
        "prepTimeMinutes" to prepTimeMinutes,
        "spiceLevel" to spiceLevel,
        "imageKey" to imageKey
    )
}

@Keep
@IgnoreExtraProperties
data class MenuVersion(
    @DocumentId val id: String = "",
    val versionLabel: String = "",
    val sourceType: String = "Manual Snapshot",
    val fileName: String = "",
    val itemCount: Long = 0L,
    val notes: String = "",
    val publishedBy: String = "",
    val snapshotItems: List<MenuSnapshotItem> = emptyList(),
    @ServerTimestamp val createdAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class ContactMessage(
    @DocumentId val id: String = "",
    val userId: String = "",
    val senderName: String = "",
    val senderEmail: String = "",
    val senderPhone: String = "",
    val subject: String = "",
    val message: String = "",
    val status: String = "New",
    @ServerTimestamp val createdAt: Timestamp? = null
)

data class CartEntry(
    val item: MenuItem,
    val quantity: Int
)

data class ImportedMenuDraft(
    val tempId: String,
    val name: String,
    val hindiName: String,
    val category: String,
    val description: String,
    val price: Double,
    val veg: Boolean,
    val spiceLevel: String = "Mild",
    val prepTimeMinutes: Long = 15L,
    val selected: Boolean = true
)

sealed interface UiState<out T> {
    data object Loading : UiState<Nothing>
    data class Success<T>(val data: T) : UiState<T>
    data class Error(val message: String) : UiState<Nothing>
}
