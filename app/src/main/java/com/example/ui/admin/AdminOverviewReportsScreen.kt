package com.example.ui.admin

import android.content.Intent
import androidx.compose.foundation.Canvas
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
import androidx.compose.material.icons.filled.AttachMoney
import androidx.compose.material.icons.filled.EventSeat
import androidx.compose.material.icons.filled.People
import androidx.compose.material.icons.filled.ReceiptLong
import androidx.compose.material.icons.filled.Share
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.data.MenuItem
import com.example.data.RestaurantOrder
import com.example.data.StaffMember
import com.example.data.TableReservation
import com.example.data.UiState
import com.example.data.UserProfile
import com.example.ui.components.EmptyStateCard
import com.example.ui.components.StatusPill
import com.example.ui.components.formatInr
import com.example.ui.theme.EspressoDark
import com.example.ui.theme.HerbGreen
import com.example.ui.theme.SaffronOrange

@Composable
fun AdminOverviewReportsScreen(
    ordersState: UiState<List<RestaurantOrder>>,
    reservationsState: UiState<List<TableReservation>>,
    customersState: UiState<List<UserProfile>>,
    menuState: UiState<List<MenuItem>>,
    staffState: UiState<List<StaffMember>>,
    onUpdatePayment: (orderId: String, status: String, paymentStatus: String, waiterName: String) -> Unit
) {
    val context = LocalContext.current
    val orders = (ordersState as? UiState.Success)?.data ?: emptyList()
    val reservations = (reservationsState as? UiState.Success)?.data ?: emptyList()
    val customers = (customersState as? UiState.Success)?.data ?: emptyList()
    val menu = (menuState as? UiState.Success)?.data ?: emptyList()
    val staff = (staffState as? UiState.Success)?.data ?: emptyList()

    val validOrders = orders.filter { it.status != "Cancelled" }
    val totalRevenue = validOrders.sumOf { it.totalAmount }
    val paidRevenue = validOrders.filter { it.paymentStatus == "Paid" }.sumOf { it.totalAmount }
    val pendingCollections = validOrders.filter { it.paymentStatus == "Pending" }.sumOf { it.totalAmount }

    val orderTypeBreakdown = listOf(
        "Delivery" to validOrders.filter { it.orderType == "Delivery" }.sumOf { it.totalAmount },
        "Takeaway" to validOrders.filter { it.orderType == "Takeaway" }.sumOf { it.totalAmount },
        "Dine-In" to validOrders.filter { it.orderType == "Dine-In QR" }.sumOf { it.totalAmount }
    )

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Text("Sales Reports & Executive KPIs", style = MaterialTheme.typography.headlineMedium)
        }

        // KPI Grid (2 rows of 2)
        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    KpiCard(
                        icon = Icons.Filled.AttachMoney,
                        label = "Gross Sales",
                        value = formatInr(totalRevenue),
                        sub = "${validOrders.size} active/done orders",
                        modifier = Modifier.weight(1f)
                    )
                    KpiCard(
                        icon = Icons.Filled.ReceiptLong,
                        label = "Collected Paid",
                        value = formatInr(paidRevenue),
                        sub = "Pending: ${formatInr(pendingCollections)}",
                        modifier = Modifier.weight(1f)
                    )
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    KpiCard(
                        icon = Icons.Filled.EventSeat,
                        label = "Table Bookings",
                        value = "${reservations.size}",
                        sub = "${reservations.count { it.status == "Requested" }} pending review",
                        modifier = Modifier.weight(1f)
                    )
                    KpiCard(
                        icon = Icons.Filled.People,
                        label = "Customers & Staff",
                        value = "${customers.size} / ${staff.size}",
                        sub = "${menu.size} live dishes",
                        modifier = Modifier.weight(1f)
                    )
                }
            }
        }

        // Compose Canvas Revenue Chart
        item {
            Card(
                shape = RoundedCornerShape(18.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text("Revenue by Channel", style = MaterialTheme.typography.titleMedium)
                    val maxVal = (orderTypeBreakdown.maxOfOrNull { it.second } ?: 1.0).coerceAtLeast(100.0)
                    Canvas(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(140.dp)
                    ) {
                        val barWidth = size.width / (orderTypeBreakdown.size * 2f)
                        orderTypeBreakdown.forEachIndexed { idx, (_, amount) ->
                            val ratio = (amount / maxVal).toFloat().coerceIn(0.05f, 1f)
                            val barH = size.height * 0.8f * ratio
                            val left = (idx * 2 + 0.5f) * barWidth
                            drawRoundRect(
                                color = when (idx) {
                                    0 -> SaffronOrange
                                    1 -> EspressoDark
                                    else -> HerbGreen
                                },
                                topLeft = Offset(left, size.height - barH),
                                size = Size(barWidth, barH),
                                cornerRadius = CornerRadius(14f, 14f)
                            )
                        }
                    }
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceAround
                    ) {
                        orderTypeBreakdown.forEach { (label, amount) ->
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Text(label, style = MaterialTheme.typography.labelMedium)
                                Text(
                                    text = formatInr(amount),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = SaffronOrange
                                )
                            }
                        }
                    }
                }
            }
        }

        // Billing & Payment Records Ledger
        item {
            Text("Billing & Payment Records", style = MaterialTheme.typography.headlineMedium)
        }

        if (orders.isEmpty()) {
            item {
                EmptyStateCard(
                    icon = Icons.Filled.ReceiptLong,
                    title = "No billing records yet",
                    subtitle = "Invoices appear automatically as customers place Delivery, Takeaway, or Dine-In orders."
                )
            }
        } else {
            items(orders, key = { it.id }) { order ->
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
                                Text(
                                    text = "INV-${order.id.take(6).uppercase()} • ${order.customerName}",
                                    style = MaterialTheme.typography.titleSmall
                                )
                                Text(
                                    text = "${order.paymentMethod} • Subtotal ${formatInr(order.subtotal)} + GST ${formatInr(order.taxAmount)}",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            StatusPill(status = order.paymentStatus)
                        }

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = formatInr(order.totalAmount),
                                style = MaterialTheme.typography.titleLarge,
                                fontWeight = FontWeight.Bold,
                                color = SaffronOrange
                            )
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                OutlinedButton(
                                    onClick = {
                                        val nextPay = when (order.paymentStatus) {
                                            "Pending" -> "Paid"
                                            "Paid" -> "Refunded"
                                            else -> "Pending"
                                        }
                                        onUpdatePayment(order.id, order.status, nextPay, order.assignedWaiterName)
                                    },
                                    shape = RoundedCornerShape(10.dp)
                                ) {
                                    Text("Cycle Payment")
                                }
                                IconButton(
                                    onClick = {
                                        val receipt = buildString {
                                            appendLine("LAJIJ BAKKERY (लजीज बक्केरी)")
                                            appendLine("H48R+WM2, SH 79, Dumraon, Bihar 802136")
                                            appendLine("Invoice: INV-${order.id.take(6).uppercase()}")
                                            appendLine("Customer: ${order.customerName} (${order.customerPhone})")
                                            appendLine("Items: ${order.itemsSummary}")
                                            appendLine("Subtotal: ${formatInr(order.subtotal)}")
                                            appendLine("GST: ${formatInr(order.taxAmount)}")
                                            appendLine("Delivery: ${formatInr(order.deliveryFee)}")
                                            appendLine("Discount: -${formatInr(order.discountAmount)}")
                                            appendLine("Total: ${formatInr(order.totalAmount)} (${order.paymentStatus})")
                                        }
                                        val send = Intent(Intent.ACTION_SEND).apply {
                                            type = "text/plain"
                                            putExtra(Intent.EXTRA_TEXT, receipt)
                                        }
                                        context.startActivity(Intent.createChooser(send, "Share Invoice"))
                                    }
                                ) {
                                    Icon(Icons.Filled.Share, contentDescription = "Share Invoice")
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
private fun KpiCard(
    icon: ImageVector,
    label: String,
    value: String,
    sub: String,
    modifier: Modifier = Modifier
) {
    Card(
        shape = RoundedCornerShape(18.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        modifier = modifier
    ) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Surface(
                    color = MaterialTheme.colorScheme.primaryContainer,
                    shape = RoundedCornerShape(8.dp),
                    modifier = Modifier.size(30.dp)
                ) {
                    Icon(
                        imageVector = icon,
                        contentDescription = null,
                        tint = SaffronOrange,
                        modifier = Modifier.padding(6.dp)
                    )
                }
                Spacer(modifier = Modifier.width(8.dp))
                Text(label, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            Text(value, style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
            Text(sub, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}
