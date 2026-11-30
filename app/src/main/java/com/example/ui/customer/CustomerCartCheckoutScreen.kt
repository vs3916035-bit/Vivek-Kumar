package com.example.ui.customer

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.Remove
import androidx.compose.material.icons.filled.ShoppingBag
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.data.CartEntry
import com.example.data.MenuItem
import com.example.data.RestaurantProfile
import com.example.data.UserProfile
import com.example.ui.components.EmptyStateCard
import com.example.ui.components.formatInr
import com.example.ui.theme.SaffronOrange
import kotlin.math.round

@Composable
fun CustomerCartCheckoutScreen(
    cart: Map<String, CartEntry>,
    profile: RestaurantProfile,
    userProfile: UserProfile?,
    defaultUserName: String,
    onAddItem: (MenuItem) -> Unit,
    onDecrementItem: (String) -> Unit,
    onRemoveItem: (String) -> Unit,
    onBrowseMenu: () -> Unit,
    onPlaceOrder: (
        customerName: String,
        customerPhone: String,
        deliveryAddress: String,
        orderType: String,
        tableNumber: String,
        paymentMethod: String,
        useLoyaltyDiscount: Boolean,
        notes: String
    ) -> Unit
) {
    val entries = cart.values.toList()
    var customerName by rememberSaveable { mutableStateOf(userProfile?.displayName?.ifBlank { defaultUserName } ?: defaultUserName) }
    var customerPhone by rememberSaveable { mutableStateOf(userProfile?.phone ?: "") }
    var deliveryAddress by rememberSaveable { mutableStateOf(userProfile?.address?.ifBlank { "Near Station Road, Dumraon, Bihar" } ?: "Near Station Road, Dumraon, Bihar") }
    var orderType by rememberSaveable { mutableStateOf("Delivery") }
    var tableNumber by rememberSaveable { mutableStateOf("T1") }
    var paymentMethod by rememberSaveable { mutableStateOf("Cash on Delivery") }
    var useLoyaltyDiscount by rememberSaveable { mutableStateOf(false) }
    var notes by rememberSaveable { mutableStateOf("") }

    LaunchedEffect(userProfile) {
        if (userProfile != null) {
            if (customerName.isBlank()) customerName = userProfile.displayName
            if (customerPhone.isBlank() && userProfile.phone.isNotBlank()) customerPhone = userProfile.phone
            if (userProfile.address.isNotBlank()) deliveryAddress = userProfile.address
        }
    }

    if (entries.isEmpty()) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(MaterialTheme.colorScheme.background)
                .padding(20.dp),
            contentAlignment = Alignment.Center
        ) {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                EmptyStateCard(
                    icon = Icons.Filled.ShoppingBag,
                    title = "Your Lajij Bakkery cart is empty",
                    subtitle = "Add freshly baked pastries, curries, biryani, or masala chai from the menu."
                )
                Spacer(modifier = Modifier.height(16.dp))
                Button(
                    onClick = onBrowseMenu,
                    colors = ButtonDefaults.buttonColors(containerColor = SaffronOrange),
                    shape = RoundedCornerShape(14.dp)
                ) {
                    Text("Browse Food Menu")
                }
            }
        }
        return
    }

    val subtotal = entries.sumOf { it.item.price * it.quantity }
    val taxAmount = round(subtotal * (profile.taxRatePercent / 100.0))
    val deliveryFee = if (orderType == "Delivery") profile.deliveryFee else 0.0
    val availablePts = userProfile?.loyaltyPoints ?: 0L
    val discount = if (useLoyaltyDiscount && availablePts >= 50L) minOf(50.0, subtotal * 0.25) else 0.0
    val total = (subtotal + taxAmount + deliveryFee - discount).coerceAtLeast(0.0)

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Text(
                text = "Shopping Cart & Checkout",
                style = MaterialTheme.typography.headlineMedium
            )
        }

        items(entries, key = { it.item.id }) { entry ->
            Card(
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(14.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(entry.item.name, style = MaterialTheme.typography.titleSmall)
                        Text(
                            text = "${formatInr(entry.item.price)} each",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        IconButton(onClick = { onDecrementItem(entry.item.id) }) {
                            Icon(Icons.Filled.Remove, contentDescription = "Decrease")
                        }
                        Text(
                            text = entry.quantity.toString(),
                            style = MaterialTheme.typography.titleMedium
                        )
                        IconButton(onClick = { onAddItem(entry.item) }) {
                            Icon(Icons.Filled.Add, contentDescription = "Increase")
                        }
                        IconButton(onClick = { onRemoveItem(entry.item.id) }) {
                            Icon(
                                Icons.Filled.DeleteOutline,
                                contentDescription = "Remove",
                                tint = MaterialTheme.colorScheme.error
                            )
                        }
                    }
                }
            }
        }

        // Order Type & Table / Address
        item {
            Card(
                shape = RoundedCornerShape(18.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text("Order Mode", style = MaterialTheme.typography.titleMedium)
                    val types = listOf("Delivery", "Takeaway", "Dine-In QR")
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(types) { t ->
                            FilterChip(
                                selected = orderType == t,
                                onClick = { orderType = t },
                                label = { Text(t) },
                                colors = FilterChipDefaults.filterChipColors(
                                    selectedContainerColor = SaffronOrange,
                                    selectedLabelColor = Color.White
                                )
                            )
                        }
                    }

                    if (orderType == "Dine-In QR") {
                        Text(
                            text = if (profile.qrOrderingReady) "Select Table (QR Ready)"
                            else "Select Table (QR code hardware integration pending)",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            items(listOf("T1", "T2", "T3", "T4", "T5", "T6", "Family Booth")) { tbl ->
                                FilterChip(
                                    selected = tableNumber == tbl,
                                    onClick = { tableNumber = tbl },
                                    label = { Text(tbl) }
                                )
                            }
                        }
                    }

                    OutlinedTextField(
                        value = customerName,
                        onValueChange = { customerName = it },
                        label = { Text("Customer Name") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = customerPhone,
                        onValueChange = { customerPhone = it },
                        label = { Text("Mobile Number (min 6 digits)") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth().testTag("checkout_phone_input")
                    )
                    if (orderType == "Delivery") {
                        OutlinedTextField(
                            value = deliveryAddress,
                            onValueChange = { deliveryAddress = it },
                            label = { Text("Delivery Address in Dumraon") },
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                    OutlinedTextField(
                        value = notes,
                        onValueChange = { notes = it },
                        label = { Text("Kitchen Notes (optional)") },
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }
        }

        // Payment & Loyalty
        item {
            Card(
                shape = RoundedCornerShape(18.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("Payment & Rewards", style = MaterialTheme.typography.titleMedium)

                    val paymentOptions = listOf(
                        "Cash on Delivery",
                        "Card / Cash at Counter",
                        if (profile.onlinePaymentsReady) "Online UPI / Razorpay" else "UPI (Gateway Pending API Key)"
                    )
                    paymentOptions.forEach { method ->
                        OutlinedButton(
                            onClick = { paymentMethod = method },
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(method)
                                if (paymentMethod == method) {
                                    Icon(Icons.Filled.CheckCircle, contentDescription = null, tint = SaffronOrange)
                                }
                            }
                        }
                    }

                    if (availablePts >= 50L) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text("Redeem 50 Loyalty Points", style = MaterialTheme.typography.titleSmall)
                                Text(
                                    text = "You have $availablePts pts • Save up to ₹50",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            Switch(
                                checked = useLoyaltyDiscount,
                                onCheckedChange = { useLoyaltyDiscount = it }
                            )
                        }
                    }
                }
            }
        }

        // Bill Summary
        item {
            Card(
                shape = RoundedCornerShape(18.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Bill Summary", style = MaterialTheme.typography.titleMedium)
                    BillRow("Subtotal", formatInr(subtotal))
                    BillRow("GST (${profile.taxRatePercent}%)", formatInr(taxAmount))
                    BillRow("Delivery Fee", if (deliveryFee == 0.0) "Free" else formatInr(deliveryFee))
                    if (discount > 0.0) {
                        BillRow("Loyalty Discount", "-${formatInr(discount)}")
                    }
                    HorizontalDivider(modifier = Modifier.padding(vertical = 4.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text("Total Payable", style = MaterialTheme.typography.titleLarge)
                        Text(
                            text = formatInr(total),
                            style = MaterialTheme.typography.titleLarge,
                            fontWeight = FontWeight.Bold,
                            color = SaffronOrange
                        )
                    }
                    Spacer(modifier = Modifier.height(6.dp))
                    Button(
                        onClick = {
                            onPlaceOrder(
                                customerName,
                                customerPhone,
                                deliveryAddress,
                                orderType,
                                if (orderType == "Dine-In QR") tableNumber else "",
                                paymentMethod,
                                useLoyaltyDiscount,
                                notes
                            )
                        },
                        enabled = profile.acceptingOnlineOrders,
                        colors = ButtonDefaults.buttonColors(containerColor = SaffronOrange),
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(52.dp)
                            .testTag("place_order_button")
                    ) {
                        Text(
                            text = if (profile.acceptingOnlineOrders) "Place Order • ${formatInr(total)}"
                            else "Online Ordering Paused",
                            style = MaterialTheme.typography.titleMedium
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun BillRow(label: String, value: String) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Text(label, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        Text(value, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.SemiBold)
    }
}
