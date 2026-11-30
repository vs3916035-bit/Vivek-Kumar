package com.example.ui.admin

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.ExitToApp
import androidx.compose.material.icons.filled.Analytics
import androidx.compose.material.icons.filled.Badge
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.People
import androidx.compose.material.icons.filled.ReceiptLong
import androidx.compose.material.icons.filled.RestaurantMenu
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.NavigationRail
import androidx.compose.material3.NavigationRailItem
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import com.example.data.ContactMessage
import com.example.data.ImportedMenuDraft
import com.example.data.MenuItem
import com.example.data.MenuVersion
import com.example.data.RestaurantOrder
import com.example.data.RestaurantProfile
import com.example.data.StaffMember
import com.example.data.TableReservation
import com.example.data.UiState
import com.example.data.UserProfile
import com.example.ui.components.LajijBrandLogo
import com.example.ui.theme.CreamIvory
import com.example.ui.theme.EspressoDark
import com.example.ui.theme.PeachCream
import com.example.ui.theme.SaffronOrange

enum class AdminTab(val label: String, val icon: ImageVector) {
    OVERVIEW("Reports", Icons.Filled.Analytics),
    ORDERS("Orders & CRM", Icons.Filled.ReceiptLong),
    MENU("Menu & Import", Icons.Filled.RestaurantMenu),
    STAFF("Staff & Config", Icons.Filled.Settings)
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AdminLoginScreen(
    profile: RestaurantProfile,
    userEmail: String,
    isAdminEligible: Boolean,
    onUnlock: (String) -> Boolean,
    onBackToCustomer: () -> Unit
) {
    BackHandler(onBack = onBackToCustomer)
    var passcode by rememberSaveable { mutableStateOf("") }
    var errorMsg by rememberSaveable { mutableStateOf<String?>(null) }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Administrator Security Gate") },
                navigationIcon = {
                    IconButton(onClick = onBackToCustomer) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Return to Customer View")
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = EspressoDark,
                    titleContentColor = CreamIvory,
                    navigationIconContentColor = CreamIvory
                )
            )
        }
    ) { inner ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(inner)
                .background(EspressoDark)
                .padding(20.dp),
            contentAlignment = Alignment.Center
        ) {
            Card(
                colors = CardDefaults.cardColors(containerColor = CreamIvory),
                shape = RoundedCornerShape(24.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .widthIn(max = 460.dp)
            ) {
                Column(
                    modifier = Modifier.padding(24.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    LajijBrandLogo(logoBase64 = profile.logoBase64, size = 60.dp)
                    Text(
                        text = "${profile.name} Admin",
                        style = MaterialTheme.typography.headlineMedium,
                        color = EspressoDark
                    )
                    Text(
                        text = "Signed in as: $userEmail",
                        style = MaterialTheme.typography.bodySmall,
                        color = EspressoDark.copy(alpha = 0.7f)
                    )

                    if (!isAdminEligible) {
                        Surface(
                            color = MaterialTheme.colorScheme.errorContainer,
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(
                                text = "Access Restricted: This Google account is not on the authorized administrator list for Cloud Firestore writes. Sign in with the owner Google account or ask an administrator to register your UID.",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onErrorContainer,
                                modifier = Modifier.padding(12.dp)
                            )
                        }
                        OutlinedButton(
                            onClick = onBackToCustomer,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text("Return to Customer Storefront")
                        }
                    } else {
                        Surface(
                            color = PeachCream,
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier.padding(10.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(Icons.Filled.Badge, contentDescription = null, tint = SaffronOrange)
                                Spacer(modifier = Modifier.width(8.dp))
                                Text(
                                    text = "Verified Administrator Account • Default Passcode: 2026",
                                    style = MaterialTheme.typography.labelMedium,
                                    color = EspressoDark
                                )
                            }
                        }

                        OutlinedTextField(
                            value = passcode,
                            onValueChange = {
                                passcode = it
                                errorMsg = null
                            },
                            label = { Text("Enter Admin Passcode") },
                            leadingIcon = { Icon(Icons.Filled.Lock, contentDescription = null) },
                            visualTransformation = PasswordVisualTransformation(),
                            singleLine = true,
                            modifier = Modifier
                                .fillMaxWidth()
                                .testTag("admin_passcode_input")
                        )

                        errorMsg?.let {
                            Text(
                                text = it,
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.error
                            )
                        }

                        Button(
                            onClick = {
                                val ok = onUnlock(passcode)
                                if (!ok) errorMsg = "Invalid admin passcode"
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = SaffronOrange),
                            shape = RoundedCornerShape(14.dp),
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(50.dp)
                                .testTag("admin_unlock_button")
                        ) {
                            Text("Unlock Admin Dashboard")
                        }
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AdminDashboardShell(
    profile: RestaurantProfile,
    menuState: UiState<List<MenuItem>>,
    ordersState: UiState<List<RestaurantOrder>>,
    reservationsState: UiState<List<TableReservation>>,
    customersState: UiState<List<UserProfile>>,
    staffState: UiState<List<StaffMember>>,
    menuVersionsState: UiState<List<MenuVersion>>,
    contactMessagesState: UiState<List<ContactMessage>>,
    importedDrafts: List<ImportedMenuDraft>,
    importedMeta: Pair<String, String>?,
    onExitAdmin: () -> Unit,
    onUpdateProfile: (RestaurantProfile) -> Unit,
    onUpdateLogo: (String) -> Unit,
    onSaveMenuItem: (MenuItem) -> Unit,
    onDeleteMenuItem: (MenuItem) -> Unit,
    onBulkAdjustPrices: (Double) -> Unit,
    onSetImportedDrafts: (List<ImportedMenuDraft>, String, String) -> Unit,
    onUpdateImportedDraft: (ImportedMenuDraft) -> Unit,
    onClearImportedDrafts: () -> Unit,
    onPublishImportedDrafts: (String) -> Unit,
    onCreateSnapshot: (String, String) -> Unit,
    onRestoreVersion: (MenuVersion) -> Unit,
    onUpdateOrderAdmin: (String, String, String, String) -> Unit,
    onUpdateReservationAdmin: (String, String, String) -> Unit,
    onSaveStaff: (StaffMember) -> Unit,
    onDeleteStaff: (StaffMember) -> Unit,
    onUpdateCustomerLoyalty: (UserProfile, Long, String) -> Unit,
    onMarkContactReplied: (String) -> Unit,
    onShowMessage: (String) -> Unit
) {
    BackHandler(onBack = onExitAdmin)
    var activeTab by rememberSaveable { mutableStateOf(AdminTab.OVERVIEW) }

    BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
        val useRail = maxWidth >= 720.dp

        Scaffold(
            topBar = {
                TopAppBar(
                    title = {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            LajijBrandLogo(logoBase64 = profile.logoBase64, size = 34.dp)
                            Spacer(modifier = Modifier.width(10.dp))
                            Column {
                                Text(
                                    text = "${profile.name} • Admin",
                                    style = MaterialTheme.typography.titleMedium,
                                    color = CreamIvory
                                )
                                Text(
                                    text = activeTab.label,
                                    style = MaterialTheme.typography.labelSmall,
                                    color = PeachCream
                                )
                            }
                        }
                    },
                    actions = {
                        OutlinedButton(
                            onClick = onExitAdmin,
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = CreamIvory),
                            shape = RoundedCornerShape(10.dp),
                            modifier = Modifier
                                .padding(end = 10.dp)
                                .testTag("exit_admin_button")
                        ) {
                            Icon(Icons.AutoMirrored.Filled.ExitToApp, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Storefront")
                        }
                    },
                    colors = TopAppBarDefaults.topAppBarColors(containerColor = EspressoDark)
                )
            },
            bottomBar = {
                if (!useRail) {
                    NavigationBar(
                        containerColor = EspressoDark,
                        modifier = Modifier.navigationBarsPadding()
                    ) {
                        AdminTab.entries.forEach { tab ->
                            NavigationBarItem(
                                selected = activeTab == tab,
                                onClick = { activeTab = tab },
                                icon = { Icon(tab.icon, contentDescription = tab.label) },
                                label = { Text(tab.label) },
                                colors = NavigationBarItemDefaults.colors(
                                    selectedIconColor = Color.White,
                                    selectedTextColor = PeachCream,
                                    indicatorColor = SaffronOrange,
                                    unselectedIconColor = CreamIvory.copy(alpha = 0.65f),
                                    unselectedTextColor = CreamIvory.copy(alpha = 0.65f)
                                )
                            )
                        }
                    }
                }
            }
        ) { inner ->
            Row(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(inner)
            ) {
                if (useRail) {
                    NavigationRail(containerColor = EspressoDark) {
                        Spacer(modifier = Modifier.height(12.dp))
                        AdminTab.entries.forEach { tab ->
                            NavigationRailItem(
                                selected = activeTab == tab,
                                onClick = { activeTab = tab },
                                icon = { Icon(tab.icon, contentDescription = tab.label) },
                                label = { Text(tab.label, color = CreamIvory) }
                            )
                        }
                    }
                }

                Box(modifier = Modifier.weight(1f).fillMaxSize()) {
                    when (activeTab) {
                        AdminTab.OVERVIEW -> AdminOverviewReportsScreen(
                            ordersState = ordersState,
                            reservationsState = reservationsState,
                            customersState = customersState,
                            menuState = menuState,
                            staffState = staffState,
                            onUpdatePayment = onUpdateOrderAdmin
                        )
                        AdminTab.ORDERS -> AdminOperationsScreen(
                            ordersState = ordersState,
                            reservationsState = reservationsState,
                            customersState = customersState,
                            staffState = staffState,
                            contactMessagesState = contactMessagesState,
                            onUpdateOrderAdmin = onUpdateOrderAdmin,
                            onUpdateReservationAdmin = onUpdateReservationAdmin,
                            onUpdateCustomerLoyalty = onUpdateCustomerLoyalty,
                            onMarkContactReplied = onMarkContactReplied
                        )
                        AdminTab.MENU -> AdminMenuManagerScreen(
                            menuState = menuState,
                            menuVersionsState = menuVersionsState,
                            importedDrafts = importedDrafts,
                            importedMeta = importedMeta,
                            onSaveMenuItem = onSaveMenuItem,
                            onDeleteMenuItem = onDeleteMenuItem,
                            onBulkAdjustPrices = onBulkAdjustPrices,
                            onSetImportedDrafts = onSetImportedDrafts,
                            onUpdateImportedDraft = onUpdateImportedDraft,
                            onClearImportedDrafts = onClearImportedDrafts,
                            onPublishImportedDrafts = onPublishImportedDrafts,
                            onCreateSnapshot = onCreateSnapshot,
                            onRestoreVersion = onRestoreVersion,
                            onShowMessage = onShowMessage
                        )
                        AdminTab.STAFF -> AdminStaffSettingsScreen(
                            profile = profile,
                            staffState = staffState,
                            onUpdateProfile = onUpdateProfile,
                            onUpdateLogo = onUpdateLogo,
                            onSaveStaff = onSaveStaff,
                            onDeleteStaff = onDeleteStaff,
                            onShowMessage = onShowMessage
                        )
                    }
                }
            }
        }
    }
}
