package com.example.ui.customer

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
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
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.AdminPanelSettings
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Phone
import androidx.compose.material.icons.filled.ReceiptLong
import androidx.compose.material.icons.filled.Replay
import androidx.compose.material.icons.filled.Stars
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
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
import com.example.data.RestaurantOrder
import com.example.data.UiState
import com.example.data.UserProfile
import com.example.ui.components.EmptyStateCard
import com.example.ui.components.StatusPill
import com.example.ui.components.formatInr
import com.example.ui.theme.CreamIvory
import com.example.ui.theme.EspressoDark
import com.example.ui.theme.PeachCream
import com.example.ui.theme.SaffronOrange

@Composable
fun CustomerAccountOrdersScreen(
    userEmail: String,
    defaultUserName: String,
    userProfile: UserProfile?,
    ordersState: UiState<List<RestaurantOrder>>,
    onSaveProfile: (name: String, phone: String, address: String) -> Unit,
    onCancelOrder: (String) -> Unit,
    onReorder: (RestaurantOrder) -> Unit,
    onOpenAbout: () -> Unit,
    onOpenContact: () -> Unit,
    onOpenAdminPortal: () -> Unit,
    onSignOut: () -> Unit
) {
    var displayName by rememberSaveable { mutableStateOf(userProfile?.displayName?.ifBlank { defaultUserName } ?: defaultUserName) }
    var phone by rememberSaveable { mutableStateOf(userProfile?.phone ?: "") }
    var address by rememberSaveable { mutableStateOf(userProfile?.address ?: "") }

    LaunchedEffect(userProfile) {
        if (userProfile != null) {
            displayName = userProfile.displayName
            phone = userProfile.phone
            address = userProfile.address
        }
    }

    val loyaltyPts = userProfile?.loyaltyPoints ?: 0L
    val tier = userProfile?.loyaltyTier ?: "Bronze"
    val nextGoal = when (tier) {
        "Bronze" -> 200L
        "Silver" -> 500L
        "Gold" -> 1000L
        else -> 1500L
    }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // 1. Loyalty Tier Card
        item {
            Card(
                shape = RoundedCornerShape(22.dp),
                colors = CardDefaults.cardColors(containerColor = EspressoDark)
            ) {
                Column(modifier = Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Filled.Stars, contentDescription = null, tint = SaffronOrange)
                            Spacer(modifier = Modifier.width(8.dp))
                            Text(
                                text = "Lajij Royal Club",
                                style = MaterialTheme.typography.titleMedium,
                                color = CreamIvory
                            )
                        }
                        Surface(color = SaffronOrange, shape = RoundedCornerShape(50)) {
                            Text(
                                text = "$tier Tier",
                                color = Color.White,
                                style = MaterialTheme.typography.labelMedium,
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 4.dp)
                            )
                        }
                    }

                    Text(
                        text = "$loyaltyPts Points",
                        style = MaterialTheme.typography.displayMedium,
                        color = PeachCream
                    )
                    LinearProgressIndicator(
                        progress = { (loyaltyPts.toFloat() / nextGoal.toFloat()).coerceIn(0.05f, 1f) },
                        color = SaffronOrange,
                        trackColor = CreamIvory.copy(alpha = 0.2f),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(8.dp)
                    )
                    Text(
                        text = "Redeem 50+ points at checkout for instant savings • $userEmail",
                        style = MaterialTheme.typography.bodySmall,
                        color = CreamIvory.copy(alpha = 0.78f)
                    )
                }
            }
        }

        // 2. Customer Registration / Profile Details
        item {
            Card(
                shape = RoundedCornerShape(18.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("Customer Profile & Delivery Details", style = MaterialTheme.typography.titleMedium)
                    OutlinedTextField(
                        value = displayName,
                        onValueChange = { displayName = it },
                        label = { Text("Full Name") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = phone,
                        onValueChange = { phone = it },
                        label = { Text("Phone Number") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = address,
                        onValueChange = { address = it },
                        label = { Text("Default Dumraon Address") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    Button(
                        onClick = { onSaveProfile(displayName, phone, address) },
                        colors = ButtonDefaults.buttonColors(containerColor = SaffronOrange),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth().testTag("save_customer_profile_btn")
                    ) {
                        Text("Save Profile")
                    }
                }
            }
        }

        // 3. Info & Admin Portal Links
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                OutlinedButton(
                    onClick = onOpenAbout,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.weight(1f)
                ) {
                    Icon(Icons.Filled.Info, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("About Us")
                }
                OutlinedButton(
                    onClick = onOpenContact,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.weight(1f)
                ) {
                    Icon(Icons.Filled.Phone, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("Contact & Map")
                }
            }
        }

        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Button(
                    onClick = onOpenAdminPortal,
                    colors = ButtonDefaults.buttonColors(containerColor = EspressoDark),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.weight(1f).testTag("open_admin_portal_btn")
                ) {
                    Icon(Icons.Filled.AdminPanelSettings, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("Admin Portal")
                }
                OutlinedButton(
                    onClick = onSignOut,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.weight(1f).testTag("sign_out_button")
                ) {
                    Icon(Icons.AutoMirrored.Filled.Logout, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("Sign Out")
                }
            }
        }

        // 4. Order History
        item {
            Text("Order History", style = MaterialTheme.typography.headlineMedium)
        }

        when (ordersState) {
            is UiState.Loading -> item { CircularProgressIndicator(color = SaffronOrange) }
            is UiState.Error -> item {
                EmptyStateCard(
                    icon = Icons.Filled.ReceiptLong,
                    title = "Could not load orders",
                    subtitle = ordersState.message
                )
            }
            is UiState.Success -> {
                if (ordersState.data.isEmpty()) {
                    item {
                        EmptyStateCard(
                            icon = Icons.Filled.ReceiptLong,
                            title = "No orders placed yet",
                            subtitle = "Your online orders and receipts will appear here in real time."
                        )
                    }
                } else {
                    items(ordersState.data, key = { it.id }) { order ->
                        Card(
                            shape = RoundedCornerShape(18.dp),
                            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                        ) {
                            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        text = "Order #${order.id.take(6).uppercase()}",
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = FontWeight.Bold
                                    )
                                    StatusPill(status = order.status)
                                }
                                Text(order.itemsSummary, style = MaterialTheme.typography.titleSmall)
                                Text(
                                    text = "${order.orderType} • ${order.paymentMethod} (${order.paymentStatus})",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                if (order.assignedWaiterName.isNotBlank()) {
                                    Text(
                                        text = "Assigned Waiter: ${order.assignedWaiterName}",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = SaffronOrange
                                    )
                                }
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        text = formatInr(order.totalAmount),
                                        style = MaterialTheme.typography.titleMedium,
                                        fontWeight = FontWeight.Bold
                                    )
                                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        if (order.status == "Placed") {
                                            OutlinedButton(onClick = { onCancelOrder(order.id) }) {
                                                Text("Cancel")
                                            }
                                        }
                                        Button(
                                            onClick = { onReorder(order) },
                                            colors = ButtonDefaults.buttonColors(containerColor = SaffronOrange),
                                            shape = RoundedCornerShape(10.dp)
                                        ) {
                                            Icon(Icons.Filled.Replay, contentDescription = null, modifier = Modifier.size(16.dp))
                                            Spacer(modifier = Modifier.width(4.dp))
                                            Text("Reorder")
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
