package com.example.ui.admin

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
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Email
import androidx.compose.material.icons.filled.EventSeat
import androidx.compose.material.icons.filled.People
import androidx.compose.material.icons.filled.ReceiptLong
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRow
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.data.ContactMessage
import com.example.data.RestaurantOrder
import com.example.data.StaffMember
import com.example.data.TableReservation
import com.example.data.UiState
import com.example.data.UserProfile
import com.example.ui.components.EmptyStateCard
import com.example.ui.components.StatusPill
import com.example.ui.components.formatInr
import com.example.ui.theme.SaffronOrange

@Composable
fun AdminOperationsScreen(
    ordersState: UiState<List<RestaurantOrder>>,
    reservationsState: UiState<List<TableReservation>>,
    customersState: UiState<List<UserProfile>>,
    staffState: UiState<List<StaffMember>>,
    contactMessagesState: UiState<List<ContactMessage>>,
    onUpdateOrderAdmin: (String, String, String, String) -> Unit,
    onUpdateReservationAdmin: (String, String, String) -> Unit,
    onUpdateCustomerLoyalty: (UserProfile, Long, String) -> Unit,
    onMarkContactReplied: (String) -> Unit
) {
    var subTab by rememberSaveable { mutableIntStateOf(0) }
    val waiters = ((staffState as? UiState.Success)?.data ?: emptyList())
        .filter { it.role == "Waiter" && it.active }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
    ) {
        TabRow(selectedTabIndex = subTab) {
            Tab(selected = subTab == 0, onClick = { subTab = 0 }, text = { Text("Orders") })
            Tab(selected = subTab == 1, onClick = { subTab = 1 }, text = { Text("Tables") })
            Tab(selected = subTab == 2, onClick = { subTab = 2 }, text = { Text("Customers") })
            Tab(selected = subTab == 3, onClick = { subTab = 3 }, text = { Text("Inbox") })
        }

        when (subTab) {
            0 -> AdminOrdersBoard(
                orders = (ordersState as? UiState.Success)?.data ?: emptyList(),
                waiters = waiters,
                onUpdateOrderAdmin = onUpdateOrderAdmin
            )
            1 -> AdminReservationsDesk(
                reservations = (reservationsState as? UiState.Success)?.data ?: emptyList(),
                onUpdateReservationAdmin = onUpdateReservationAdmin
            )
            2 -> AdminCustomersLoyaltyTab(
                customers = (customersState as? UiState.Success)?.data ?: emptyList(),
                onUpdateCustomerLoyalty = onUpdateCustomerLoyalty
            )
            3 -> AdminInquiriesTab(
                messages = (contactMessagesState as? UiState.Success)?.data ?: emptyList(),
                onMarkReplied = onMarkContactReplied
            )
        }
    }
}

@Composable
private fun AdminOrdersBoard(
    orders: List<RestaurantOrder>,
    waiters: List<StaffMember>,
    onUpdateOrderAdmin: (String, String, String, String) -> Unit
) {
    var filterStatus by rememberSaveable { mutableStateOf("All") }
    val statuses = listOf("All", "Placed", "Preparing", "Ready", "Out for Delivery", "Completed", "Cancelled")
    val filtered = orders.filter { filterStatus == "All" || it.status == filterStatus }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(statuses) { st ->
                    FilterChip(
                        selected = filterStatus == st,
                        onClick = { filterStatus = st },
                        label = { Text(st) },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = SaffronOrange,
                            selectedLabelColor = Color.White
                        )
                    )
                }
            }
        }

        if (filtered.isEmpty()) {
            item {
                EmptyStateCard(
                    icon = Icons.Filled.ReceiptLong,
                    title = "No orders in '$filterStatus'",
                    subtitle = "Incoming customer orders will appear here live."
                )
            }
        } else {
            items(filtered, key = { it.id }) { order ->
                Card(
                    shape = RoundedCornerShape(18.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Text(
                                    text = "#${order.id.take(6).uppercase()} • ${order.customerName}",
                                    style = MaterialTheme.typography.titleMedium
                                )
                                Text(
                                    text = "${order.customerPhone} • ${order.orderType} ${if (order.tableNumber.isNotBlank()) "(${order.tableNumber})" else ""}",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            StatusPill(status = order.status)
                        }
                        Text(order.itemsSummary, style = MaterialTheme.typography.bodyMedium)
                        Text(
                            text = "Total: ${formatInr(order.totalAmount)} • ${order.paymentMethod} (${order.paymentStatus})",
                            style = MaterialTheme.typography.labelLarge,
                            color = SaffronOrange
                        )

                        // Assign Waiter Chips
                        if (waiters.isNotEmpty()) {
                            Text("Assign Waiter:", style = MaterialTheme.typography.labelMedium)
                            LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                items(waiters, key = { it.id }) { waiter ->
                                    FilterChip(
                                        selected = order.assignedWaiterName == waiter.name,
                                        onClick = {
                                            onUpdateOrderAdmin(order.id, order.status, order.paymentStatus, waiter.name)
                                        },
                                        label = { Text(waiter.name) }
                                    )
                                }
                            }
                        }

                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            val nextStatus = when (order.status) {
                                "Placed" -> "Preparing"
                                "Preparing" -> "Ready"
                                "Ready" -> if (order.orderType == "Delivery") "Out for Delivery" else "Completed"
                                "Out for Delivery" -> "Completed"
                                else -> null
                            }
                            if (nextStatus != null) {
                                Button(
                                    onClick = {
                                        onUpdateOrderAdmin(order.id, nextStatus, order.paymentStatus, order.assignedWaiterName)
                                    },
                                    colors = ButtonDefaults.buttonColors(containerColor = SaffronOrange),
                                    shape = RoundedCornerShape(10.dp),
                                    modifier = Modifier.weight(1f)
                                ) {
                                    Text("Mark $nextStatus")
                                }
                            }
                            if (order.paymentStatus != "Paid") {
                                OutlinedButton(
                                    onClick = {
                                        onUpdateOrderAdmin(order.id, order.status, "Paid", order.assignedWaiterName)
                                    },
                                    shape = RoundedCornerShape(10.dp)
                                ) {
                                    Text("Mark Paid")
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun AdminReservationsDesk(
    reservations: List<TableReservation>,
    onUpdateReservationAdmin: (String, String, String) -> Unit
) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        if (reservations.isEmpty()) {
            item {
                EmptyStateCard(
                    icon = Icons.Filled.EventSeat,
                    title = "No reservations yet",
                    subtitle = "Customer table booking requests appear here for confirmation & table assignment."
                )
            }
        } else {
            items(reservations, key = { it.id }) { res ->
                Card(
                    shape = RoundedCornerShape(16.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Text("${res.guestName} (${res.guestCount} Guests)", style = MaterialTheme.typography.titleMedium)
                                Text(
                                    text = "${res.reservationDate} • ${res.timeSlot} • ${res.seatingPreference}",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            StatusPill(status = res.status)
                        }

                        Text("Assign Table:", style = MaterialTheme.typography.labelMedium)
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            items(listOf("T1", "T2", "T3", "T4", "T5", "Booth-A")) { tbl ->
                                FilterChip(
                                    selected = res.tableAssigned == tbl,
                                    onClick = { onUpdateReservationAdmin(res.id, res.status, tbl) },
                                    label = { Text(tbl) }
                                )
                            }
                        }

                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            if (res.status == "Requested") {
                                Button(
                                    onClick = {
                                        onUpdateReservationAdmin(res.id, "Confirmed", res.tableAssigned.ifBlank { "T1" })
                                    },
                                    colors = ButtonDefaults.buttonColors(containerColor = SaffronOrange),
                                    modifier = Modifier.weight(1f)
                                ) { Text("Confirm") }
                            } else if (res.status == "Confirmed") {
                                Button(
                                    onClick = {
                                        onUpdateReservationAdmin(res.id, "Seated", res.tableAssigned.ifBlank { "T1" })
                                    },
                                    colors = ButtonDefaults.buttonColors(containerColor = SaffronOrange),
                                    modifier = Modifier.weight(1f)
                                ) { Text("Mark Seated") }
                            } else if (res.status == "Seated") {
                                Button(
                                    onClick = { onUpdateReservationAdmin(res.id, "Completed", res.tableAssigned) },
                                    colors = ButtonDefaults.buttonColors(containerColor = SaffronOrange),
                                    modifier = Modifier.weight(1f)
                                ) { Text("Complete") }
                            }
                            if (res.status !in listOf("Completed", "Cancelled")) {
                                OutlinedButton(
                                    onClick = { onUpdateReservationAdmin(res.id, "Cancelled", res.tableAssigned) }
                                ) { Text("Cancel") }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun AdminCustomersLoyaltyTab(
    customers: List<UserProfile>,
    onUpdateCustomerLoyalty: (UserProfile, Long, String) -> Unit
) {
    var search by rememberSaveable { mutableStateOf("") }
    val filtered = customers.filter {
        search.isBlank() ||
            it.displayName.lowercase().contains(search.lowercase()) ||
            it.phone.contains(search) ||
            it.email.lowercase().contains(search.lowercase())
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            OutlinedTextField(
                value = search,
                onValueChange = { search = it },
                label = { Text("Search Customers by Name, Email, or Phone") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
        }

        if (filtered.isEmpty()) {
            item {
                EmptyStateCard(
                    icon = Icons.Filled.People,
                    title = "No registered customer profiles yet",
                    subtitle = "Customers appear here after saving their profile or placing an order."
                )
            }
        } else {
            items(filtered, key = { it.userId }) { customer ->
                Card(
                    shape = RoundedCornerShape(16.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Text(customer.displayName, style = MaterialTheme.typography.titleMedium)
                                Text(
                                    text = "${customer.email} • ${customer.phone.ifBlank { "No phone" }}",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            StatusPill(status = customer.loyaltyTier)
                        }
                        Text(
                            text = "Loyalty Balance: ${customer.loyaltyPoints} pts",
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.Bold,
                            color = SaffronOrange
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            OutlinedButton(
                                onClick = { onUpdateCustomerLoyalty(customer, 50L, customer.loyaltyTier) },
                                modifier = Modifier.weight(1f)
                            ) { Text("+50 Pts") }
                            OutlinedButton(
                                onClick = { onUpdateCustomerLoyalty(customer, -50L, customer.loyaltyTier) },
                                modifier = Modifier.weight(1f)
                            ) { Text("-50 Pts") }
                            Button(
                                onClick = {
                                    val nextTier = when (customer.loyaltyTier) {
                                        "Bronze" -> "Silver"
                                        "Silver" -> "Gold"
                                        "Gold" -> "Royal"
                                        else -> "Bronze"
                                    }
                                    onUpdateCustomerLoyalty(customer, 0L, nextTier)
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = SaffronOrange),
                                modifier = Modifier.weight(1f)
                            ) { Text("Cycle Tier") }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun AdminInquiriesTab(
    messages: List<ContactMessage>,
    onMarkReplied: (String) -> Unit
) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        if (messages.isEmpty()) {
            item {
                EmptyStateCard(
                    icon = Icons.Filled.Email,
                    title = "No contact inquiries yet",
                    subtitle = "Customer catering or table inquiries sent from the Contact page appear here."
                )
            }
        } else {
            items(messages, key = { it.id }) { msg ->
                Card(
                    shape = RoundedCornerShape(16.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(msg.subject, style = MaterialTheme.typography.titleMedium)
                            StatusPill(status = msg.status)
                        }
                        Text(
                            text = "From: ${msg.senderName} (${msg.senderPhone.ifBlank { msg.senderEmail }})",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Text(msg.message, style = MaterialTheme.typography.bodyMedium)
                        if (msg.status == "New") {
                            OutlinedButton(onClick = { onMarkReplied(msg.id) }) {
                                Text("Mark Replied")
                            }
                        }
                    }
                }
            }
        }
    }
}
