package com.example.ui.admin

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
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
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.Image
import androidx.compose.material.icons.filled.Save
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRow
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import com.example.data.RestaurantProfile
import com.example.data.StaffMember
import com.example.data.UiState
import com.example.ui.components.LajijBrandLogo
import com.example.ui.components.StatusPill
import com.example.ui.components.encodeUriToCompressedBase64
import com.example.ui.components.formatInr
import com.example.ui.theme.SaffronOrange

@Composable
fun AdminStaffSettingsScreen(
    profile: RestaurantProfile,
    staffState: UiState<List<StaffMember>>,
    onUpdateProfile: (RestaurantProfile) -> Unit,
    onUpdateLogo: (String) -> Unit,
    onSaveStaff: (StaffMember) -> Unit,
    onDeleteStaff: (StaffMember) -> Unit,
    onShowMessage: (String) -> Unit
) {
    var subTab by rememberSaveable { mutableIntStateOf(0) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
    ) {
        TabRow(selectedTabIndex = subTab) {
            Tab(selected = subTab == 0, onClick = { subTab = 0 }, text = { Text("Staff & Waiters") })
            Tab(selected = subTab == 1, onClick = { subTab = 1 }, text = { Text("Profile & Logo") })
            Tab(selected = subTab == 2, onClick = { subTab = 2 }, text = { Text("Settings & APIs") })
        }

        when (subTab) {
            0 -> StaffAndWaitersTab(
                staff = (staffState as? UiState.Success)?.data ?: emptyList(),
                onSaveStaff = onSaveStaff,
                onDeleteStaff = onDeleteStaff
            )
            1 -> RestaurantBrandingTab(
                profile = profile,
                onUpdateProfile = onUpdateProfile,
                onUpdateLogo = onUpdateLogo,
                onShowMessage = onShowMessage
            )
            2 -> RestaurantSettingsTab(
                profile = profile,
                onUpdateProfile = onUpdateProfile
            )
        }
    }
}

@Composable
private fun StaffAndWaitersTab(
    staff: List<StaffMember>,
    onSaveStaff: (StaffMember) -> Unit,
    onDeleteStaff: (StaffMember) -> Unit
) {
    var filterWaitersOnly by rememberSaveable { mutableStateOf(false) }
    var editingStaff by remember { mutableStateOf<StaffMember?>(null) }

    val displayed = staff.filter { !filterWaitersOnly || it.role == "Waiter" }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    FilterChip(
                        selected = !filterWaitersOnly,
                        onClick = { filterWaitersOnly = false },
                        label = { Text("All Staff (${staff.size})") },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = SaffronOrange,
                            selectedLabelColor = Color.White
                        )
                    )
                    FilterChip(
                        selected = filterWaitersOnly,
                        onClick = { filterWaitersOnly = true },
                        label = { Text("Waiters (${staff.count { it.role == "Waiter" }})") },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = SaffronOrange,
                            selectedLabelColor = Color.White
                        )
                    )
                }
                Button(
                    onClick = { editingStaff = StaffMember() },
                    colors = ButtonDefaults.buttonColors(containerColor = SaffronOrange),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Icon(Icons.Filled.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("Add")
                }
            }
        }

        items(displayed, key = { it.id }) { member ->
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
                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text(member.name, style = MaterialTheme.typography.titleMedium)
                            StatusPill(status = if (member.active) "Active" else "Inactive")
                        }
                        Text(
                            text = "${member.role} • ${member.shift} Shift • ${member.phone}",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Text(
                            text = "Station/Tables: ${member.assignedTables.ifBlank { "Unassigned" }} • Salary: ${formatInr(member.salaryMonthly)}/mo",
                            style = MaterialTheme.typography.bodySmall,
                            color = SaffronOrange
                        )
                    }
                    IconButton(onClick = { editingStaff = member }) {
                        Icon(Icons.Filled.Edit, contentDescription = "Edit staff")
                    }
                    IconButton(onClick = { onDeleteStaff(member) }) {
                        Icon(Icons.Filled.Delete, contentDescription = "Delete staff", tint = MaterialTheme.colorScheme.error)
                    }
                }
            }
        }
    }

    editingStaff?.let { initial ->
        StaffEditorDialog(
            initial = initial,
            onDismiss = { editingStaff = null },
            onSave = {
                onSaveStaff(it)
                editingStaff = null
            }
        )
    }
}

@Composable
private fun StaffEditorDialog(
    initial: StaffMember,
    onDismiss: () -> Unit,
    onSave: (StaffMember) -> Unit
) {
    var name by remember { mutableStateOf(initial.name) }
    var role by remember { mutableStateOf(initial.role) }
    var phone by remember { mutableStateOf(initial.phone) }
    var shift by remember { mutableStateOf(initial.shift) }
    var tables by remember { mutableStateOf(initial.assignedTables) }
    var salaryText by remember { mutableStateOf(initial.salaryMonthly.toInt().toString()) }
    var active by remember { mutableStateOf(initial.active) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(if (initial.id.isBlank()) "Add Employee / Waiter" else "Edit ${initial.name}") },
        text = {
            Column(
                modifier = Modifier.verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text("Full Name") }, singleLine = true)
                Text("Role", style = MaterialTheme.typography.labelMedium)
                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(listOf("Waiter", "Head Chef", "Pastry Baker", "Cashier", "Delivery")) { r ->
                        FilterChip(selected = role == r, onClick = { role = r }, label = { Text(r) })
                    }
                }
                OutlinedTextField(value = phone, onValueChange = { phone = it }, label = { Text("Phone") }, singleLine = true)
                OutlinedTextField(value = tables, onValueChange = { tables = it }, label = { Text("Assigned Tables / Station") }, singleLine = true)
                OutlinedTextField(value = shift, onValueChange = { shift = it }, label = { Text("Shift (Morning / Evening / Full Day)") }, singleLine = true)
                OutlinedTextField(value = salaryText, onValueChange = { salaryText = it }, label = { Text("Monthly Salary (INR)") }, singleLine = true)
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("Active on Duty")
                    Switch(checked = active, onCheckedChange = { active = it })
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    if (name.trim().length >= 2 && phone.trim().length >= 6) {
                        onSave(
                            initial.copy(
                                name = name.trim(),
                                role = role,
                                phone = phone.trim(),
                                shift = shift.trim(),
                                assignedTables = tables.trim(),
                                salaryMonthly = salaryText.toDoubleOrNull()?.coerceAtLeast(0.0) ?: 15000.0,
                                active = active
                            )
                        )
                    }
                },
                colors = ButtonDefaults.buttonColors(containerColor = SaffronOrange)
            ) { Text("Save") }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Cancel") }
        }
    )
}

@Composable
private fun RestaurantBrandingTab(
    profile: RestaurantProfile,
    onUpdateProfile: (RestaurantProfile) -> Unit,
    onUpdateLogo: (String) -> Unit,
    onShowMessage: (String) -> Unit
) {
    val context = LocalContext.current
    var name by rememberSaveable { mutableStateOf(profile.name) }
    var hindiName by rememberSaveable { mutableStateOf(profile.hindiName) }
    var tagline by rememberSaveable { mutableStateOf(profile.tagline) }
    var address by rememberSaveable { mutableStateOf(profile.address) }
    var phone by rememberSaveable { mutableStateOf(profile.phone) }
    var email by rememberSaveable { mutableStateOf(profile.email) }
    var hours by rememberSaveable { mutableStateOf(profile.openingHours) }
    var gst by rememberSaveable { mutableStateOf(profile.gstNumber) }

    LaunchedEffect(profile) {
        name = profile.name
        hindiName = profile.hindiName
        tagline = profile.tagline
        address = profile.address
        phone = profile.phone
        email = profile.email
        hours = profile.openingHours
        gst = profile.gstNumber
    }

    val logoPicker = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickVisualMedia()
    ) { uri ->
        if (uri != null) {
            val encoded = encodeUriToCompressedBase64(context, uri, 220)
            if (encoded != null) {
                onUpdateLogo(encoded)
            } else {
                onShowMessage("Could not process selected logo image")
            }
        }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Card(
                shape = RoundedCornerShape(18.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Row(
                    modifier = Modifier.padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    LajijBrandLogo(logoBase64 = profile.logoBase64, size = 64.dp)
                    Spacer(modifier = Modifier.width(14.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text("Restaurant Logo", style = MaterialTheme.typography.titleMedium)
                        Text(
                            text = "Upload a square emblem via Android Photo Picker",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Spacer(modifier = Modifier.height(8.dp))
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Button(
                                onClick = {
                                    logoPicker.launch(
                                        PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)
                                    )
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = SaffronOrange),
                                shape = RoundedCornerShape(10.dp),
                                modifier = Modifier.testTag("upload_logo_button")
                            ) {
                                Icon(Icons.Filled.Image, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("Change Logo")
                            }
                            if (!profile.logoBase64.isNullOrBlank()) {
                                OutlinedButton(
                                    onClick = { onUpdateProfile(profile.copy(logoBase64 = null)) },
                                    shape = RoundedCornerShape(10.dp)
                                ) {
                                    Text("Reset")
                                }
                            }
                        }
                    }
                }
            }
        }

        item {
            Card(
                shape = RoundedCornerShape(18.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("Restaurant Profile Management", style = MaterialTheme.typography.titleMedium)
                    OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text("Brand Name") }, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = hindiName, onValueChange = { hindiName = it }, label = { Text("Hindi Name") }, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = tagline, onValueChange = { tagline = it }, label = { Text("Tagline") }, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = address, onValueChange = { address = it }, label = { Text("Address") }, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = phone, onValueChange = { phone = it }, label = { Text("Phone") }, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = email, onValueChange = { email = it }, label = { Text("Email") }, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = hours, onValueChange = { hours = it }, label = { Text("Opening Hours") }, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = gst, onValueChange = { gst = it }, label = { Text("GSTIN") }, modifier = Modifier.fillMaxWidth())

                    Button(
                        onClick = {
                            onUpdateProfile(
                                profile.copy(
                                    name = name,
                                    hindiName = hindiName,
                                    tagline = tagline,
                                    address = address,
                                    phone = phone,
                                    email = email,
                                    openingHours = hours,
                                    gstNumber = gst
                                )
                            )
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = SaffronOrange),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Icon(Icons.Filled.Save, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Save Restaurant Profile")
                    }
                }
            }
        }
    }
}

@Composable
private fun RestaurantSettingsTab(
    profile: RestaurantProfile,
    onUpdateProfile: (RestaurantProfile) -> Unit
) {
    var deliveryFee by rememberSaveable { mutableStateOf(profile.deliveryFee.toInt().toString()) }
    var taxRate by rememberSaveable { mutableStateOf(profile.taxRatePercent.toString()) }
    var minOrder by rememberSaveable { mutableStateOf(profile.minOrderAmount.toInt().toString()) }
    var passcode by rememberSaveable { mutableStateOf(profile.adminPasscode) }
    var acceptOrders by rememberSaveable { mutableStateOf(profile.acceptingOnlineOrders) }
    var acceptReservations by rememberSaveable { mutableStateOf(profile.acceptingReservations) }
    var smsReady by rememberSaveable { mutableStateOf(profile.smsNotificationsReady) }
    var payReady by rememberSaveable { mutableStateOf(profile.onlinePaymentsReady) }
    var qrReady by rememberSaveable { mutableStateOf(profile.qrOrderingReady) }
    var autoWaiterReady by rememberSaveable { mutableStateOf(profile.autoWaiterAssignReady) }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Card(
                shape = RoundedCornerShape(18.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("Operations & Tax Settings", style = MaterialTheme.typography.titleMedium)
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("Accept Online Orders")
                        Switch(checked = acceptOrders, onCheckedChange = { acceptOrders = it })
                    }
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("Accept Table Reservations")
                        Switch(checked = acceptReservations, onCheckedChange = { acceptReservations = it })
                    }
                    OutlinedTextField(value = deliveryFee, onValueChange = { deliveryFee = it }, label = { Text("Delivery Fee (INR)") }, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = taxRate, onValueChange = { taxRate = it }, label = { Text("GST Rate (%)") }, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = minOrder, onValueChange = { minOrder = it }, label = { Text("Minimum Order Amount (INR)") }, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = passcode, onValueChange = { passcode = it }, label = { Text("Admin Portal Passcode (min 4 chars)") }, modifier = Modifier.fillMaxWidth())
                }
            }
        }

        item {
            Card(
                shape = RoundedCornerShape(18.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Future Integration Readiness", style = MaterialTheme.typography.titleMedium)
                    Text(
                        text = "External providers require valid API credentials before live activation. Enable scaffolding flags below when ready:",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    IntegrationToggleRow("SMS Order Alerts (Twilio / MSG91)", smsReady) { smsReady = it }
                    IntegrationToggleRow("Online Payment Gateway (Razorpay / UPI)", payReady) { payReady = it }
                    IntegrationToggleRow("QR Table Ordering Hardware", qrReady) { qrReady = it }
                    IntegrationToggleRow("Automatic Waiter Assignment Engine", autoWaiterReady) { autoWaiterReady = it }

                    Spacer(modifier = Modifier.height(6.dp))
                    Button(
                        onClick = {
                            onUpdateProfile(
                                profile.copy(
                                    deliveryFee = deliveryFee.toDoubleOrNull()?.coerceIn(0.0, 5000.0) ?: 25.0,
                                    taxRatePercent = taxRate.toDoubleOrNull()?.coerceIn(0.0, 50.0) ?: 5.0,
                                    minOrderAmount = minOrder.toDoubleOrNull()?.coerceIn(0.0, 10000.0) ?: 149.0,
                                    adminPasscode = passcode.trim().takeIf { it.length >= 4 } ?: "2026",
                                    acceptingOnlineOrders = acceptOrders,
                                    acceptingReservations = acceptReservations,
                                    smsNotificationsReady = smsReady,
                                    onlinePaymentsReady = payReady,
                                    qrOrderingReady = qrReady,
                                    autoWaiterAssignReady = autoWaiterReady
                                )
                            )
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = SaffronOrange),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text("Save Settings")
                    }
                }
            }
        }
    }
}

@Composable
private fun IntegrationToggleRow(
    title: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit
) {
    Surface(
        color = MaterialTheme.colorScheme.surface,
        shape = RoundedCornerShape(12.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp, vertical = 6.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(title, style = MaterialTheme.typography.titleSmall)
                Text(
                    text = if (checked) "Hook Enabled (Awaiting API Credentials)" else "Not Connected",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            Switch(checked = checked, onCheckedChange = onCheckedChange)
        }
    }
}
