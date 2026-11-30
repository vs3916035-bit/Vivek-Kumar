package com.example

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AdminPanelSettings
import androidx.compose.material.icons.filled.EventSeat
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.RestaurantMenu
import androidx.compose.material.icons.filled.ShoppingBag
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.NavigationRail
import androidx.compose.material3.NavigationRailItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import androidx.credentials.CredentialManager
import androidx.lifecycle.ViewModelProvider.AndroidViewModelFactory.Companion.APPLICATION_KEY
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.lifecycle.viewmodel.initializer
import androidx.lifecycle.viewmodel.viewModelFactory
import com.example.auth.LajijAuthScreen
import com.example.auth.attemptAutoSignIn
import com.example.auth.authStateFlow
import com.example.auth.signOut
import com.example.data.LajijRepository
import com.example.data.SampleData
import com.example.data.UiState
import com.example.ui.admin.AdminDashboardShell
import com.example.ui.admin.AdminLoginScreen
import com.example.ui.components.LajijBrandLogo
import com.example.ui.customer.AboutUsScreen
import com.example.ui.customer.ContactLocationScreen
import com.example.ui.customer.CustomerAccountOrdersScreen
import com.example.ui.customer.CustomerCartCheckoutScreen
import com.example.ui.customer.CustomerHomeScreen
import com.example.ui.customer.CustomerMenuScreen
import com.example.ui.customer.CustomerReservationsScreen
import com.example.ui.theme.CreamIvory
import com.example.ui.theme.EspressoDark
import com.example.ui.theme.LajijBakkeryTheme
import com.example.ui.theme.PeachCream
import com.example.ui.theme.SaffronOrange
import com.example.viewmodel.LajijViewModel
import com.google.firebase.Firebase
import com.google.firebase.auth.auth
import com.google.firebase.firestore.FirebaseFirestore

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            LajijBakkeryTheme {
                AppContent()
            }
        }
    }
}

private enum class CustomerTab(val label: String, val icon: ImageVector) {
    HOME("Home", Icons.Filled.Home),
    MENU("Menu", Icons.Filled.RestaurantMenu),
    CART("Cart", Icons.Filled.ShoppingBag),
    RESERVE("Reserve", Icons.Filled.EventSeat),
    ACCOUNT("Account", Icons.Filled.Person)
}

private enum class AppMode {
    CUSTOMER,
    ABOUT_US,
    CONTACT_MAP,
    ADMIN_PORTAL
}

@Composable
fun AppContent() {
    val auth = remember { Firebase.auth }
    val currentUser by auth.authStateFlow().collectAsStateWithLifecycle(initialValue = auth.currentUser)
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val credentialManager = remember(context) { CredentialManager.create(context) }

    LaunchedEffect(Unit) {
        attemptAutoSignIn(
            context = context,
            credentialManager = credentialManager,
            onAuthSuccess = {},
            onUnauthenticated = {},
            scope = scope
        )
    }

    val user = currentUser
    if (user == null) {
        LajijAuthScreen(onAuthSuccess = {})
    } else {
        key(user.uid) {
            val viewModel: LajijViewModel = viewModel(
                key = user.uid,
                factory = viewModelFactory {
                    initializer {
                        val app = checkNotNull(this[APPLICATION_KEY]) {
                            "APPLICATION_KEY missing from CreationExtras"
                        }
                        val databaseId = app.getString(R.string.firestore_database_id)
                        val db = FirebaseFirestore.getInstance(databaseId)
                        LajijViewModel(
                            repository = LajijRepository(db, auth),
                            currentUserId = user.uid,
                            currentUserEmail = user.email ?: "",
                            currentUserName = user.displayName ?: "Guest"
                        )
                    }
                }
            )
            AuthenticatedAppShell(
                viewModel = viewModel,
                onSignOut = {
                    viewModel.lockAdmin()
                    signOut(credentialManager = credentialManager, scope = scope)
                }
            )
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun AuthenticatedAppShell(
    viewModel: LajijViewModel,
    onSignOut: () -> Unit
) {
    val profile by viewModel.restaurantProfile.collectAsStateWithLifecycle()
    val menuState by viewModel.menuState.collectAsStateWithLifecycle()
    val userProfile by viewModel.userProfile.collectAsStateWithLifecycle()
    val myOrdersState by viewModel.myOrdersState.collectAsStateWithLifecycle()
    val myReservationsState by viewModel.myReservationsState.collectAsStateWithLifecycle()
    val cart by viewModel.cart.collectAsStateWithLifecycle()
    val snackbarMsg by viewModel.snackbarMessage.collectAsStateWithLifecycle()

    val isAdminEligible by viewModel.isAdminEligible.collectAsStateWithLifecycle()
    val isAdminUnlocked by viewModel.isAdminUnlocked.collectAsStateWithLifecycle()
    val allOrdersState by viewModel.allOrdersState.collectAsStateWithLifecycle()
    val allReservationsState by viewModel.allReservationsState.collectAsStateWithLifecycle()
    val allCustomersState by viewModel.allCustomersState.collectAsStateWithLifecycle()
    val staffState by viewModel.staffState.collectAsStateWithLifecycle()
    val menuVersionsState by viewModel.menuVersionsState.collectAsStateWithLifecycle()
    val contactMessagesState by viewModel.contactMessagesState.collectAsStateWithLifecycle()
    val importedDrafts by viewModel.importedMenuDrafts.collectAsStateWithLifecycle()
    val importedMeta by viewModel.importedFileMeta.collectAsStateWithLifecycle()

    var appMode by rememberSaveable { mutableStateOf(AppMode.CUSTOMER) }
    var activeTab by rememberSaveable { mutableStateOf(CustomerTab.HOME) }
    val snackbarHostState = remember { SnackbarHostState() }

    LaunchedEffect(snackbarMsg) {
        val msg = snackbarMsg
        if (msg != null) {
            snackbarHostState.showSnackbar(msg)
            viewModel.clearSnackbar()
        }
    }

    val cartCount = cart.values.sumOf { it.quantity }
    val allMenuItems = (menuState as? UiState.Success)?.data ?: SampleData.initialMenuItems
    val popularItems = remember(allMenuItems) {
        val featured = allMenuItems.filter { it.popular && it.available }
        featured.ifEmpty { allMenuItems.take(6) }
    }

    Box(modifier = Modifier.fillMaxSize()) {
        when (appMode) {
            AppMode.ABOUT_US -> {
                AboutUsScreen(
                    profile = profile,
                    onBack = { appMode = AppMode.CUSTOMER },
                    onExploreMenu = {
                        appMode = AppMode.CUSTOMER
                        activeTab = CustomerTab.MENU
                    }
                )
            }
            AppMode.CONTACT_MAP -> {
                ContactLocationScreen(
                    profile = profile,
                    defaultName = userProfile?.displayName ?: viewModel.currentUserName,
                    onBack = { appMode = AppMode.CUSTOMER },
                    onSubmitMessage = { name, phone, subject, msg, onDone ->
                        viewModel.submitContactMessage(name, phone, subject, msg, onDone)
                    },
                    onShowMessage = viewModel::showMessage
                )
            }
            AppMode.ADMIN_PORTAL -> {
                if (!isAdminUnlocked) {
                    AdminLoginScreen(
                        profile = profile,
                        userEmail = viewModel.currentUserEmail,
                        isAdminEligible = isAdminEligible,
                        onUnlock = viewModel::unlockAdmin,
                        onBackToCustomer = { appMode = AppMode.CUSTOMER }
                    )
                } else {
                    AdminDashboardShell(
                        profile = profile,
                        menuState = menuState,
                        ordersState = allOrdersState,
                        reservationsState = allReservationsState,
                        customersState = allCustomersState,
                        staffState = staffState,
                        menuVersionsState = menuVersionsState,
                        contactMessagesState = contactMessagesState,
                        importedDrafts = importedDrafts,
                        importedMeta = importedMeta,
                        onExitAdmin = {
                            viewModel.lockAdmin()
                            appMode = AppMode.CUSTOMER
                        },
                        onUpdateProfile = viewModel::updateRestaurantProfile,
                        onUpdateLogo = viewModel::updateRestaurantLogo,
                        onSaveMenuItem = viewModel::saveMenuItem,
                        onDeleteMenuItem = viewModel::deleteMenuItem,
                        onBulkAdjustPrices = viewModel::bulkAdjustPrices,
                        onSetImportedDrafts = viewModel::setImportedDrafts,
                        onUpdateImportedDraft = viewModel::updateImportedDraft,
                        onClearImportedDrafts = viewModel::clearImportedDrafts,
                        onPublishImportedDrafts = viewModel::publishImportedDrafts,
                        onCreateSnapshot = viewModel::createManualMenuSnapshot,
                        onRestoreVersion = viewModel::restoreMenuVersion,
                        onUpdateOrderAdmin = viewModel::updateOrderAdmin,
                        onUpdateReservationAdmin = viewModel::updateReservationAdmin,
                        onSaveStaff = viewModel::saveStaffMember,
                        onDeleteStaff = viewModel::deleteStaffMember,
                        onUpdateCustomerLoyalty = viewModel::updateCustomerLoyalty,
                        onMarkContactReplied = viewModel::markContactReplied,
                        onShowMessage = viewModel::showMessage
                    )
                }
            }
            AppMode.CUSTOMER -> {
                BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
                    val useRail = maxWidth >= 720.dp

                    Scaffold(
                        snackbarHost = { SnackbarHost(hostState = snackbarHostState) },
                        topBar = {
                            TopAppBar(
                                title = {
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        LajijBrandLogo(logoBase64 = profile.logoBase64, size = 36.dp)
                                        Spacer(modifier = Modifier.width(10.dp))
                                        Column {
                                            Text(
                                                text = profile.name,
                                                style = MaterialTheme.typography.titleMedium,
                                                color = CreamIvory
                                            )
                                            Text(
                                                text = "${profile.hindiName} • Dumraon",
                                                style = MaterialTheme.typography.labelSmall,
                                                color = PeachCream
                                            )
                                        }
                                    }
                                },
                                actions = {
                                    IconButton(
                                        onClick = { appMode = AppMode.ADMIN_PORTAL },
                                        modifier = Modifier.testTag("top_admin_portal_icon")
                                    ) {
                                        Icon(
                                            imageVector = Icons.Filled.AdminPanelSettings,
                                            contentDescription = "Open Admin Portal",
                                            tint = PeachCream
                                        )
                                    }
                                },
                                colors = TopAppBarDefaults.topAppBarColors(containerColor = EspressoDark)
                            )
                        },
                        bottomBar = {
                            if (!useRail) {
                                NavigationBar(
                                    containerColor = EspressoDark,
                                    modifier = Modifier.windowInsetsPadding(WindowInsets.navigationBars)
                                ) {
                                    CustomerTab.entries.forEach { tab ->
                                        NavigationBarItem(
                                            selected = activeTab == tab,
                                            onClick = { activeTab = tab },
                                            icon = {
                                                if (tab == CustomerTab.CART && cartCount > 0) {
                                                    BadgedBox(badge = { Badge { Text("$cartCount") } }) {
                                                        Icon(tab.icon, contentDescription = tab.label)
                                                    }
                                                } else {
                                                    Icon(tab.icon, contentDescription = tab.label)
                                                }
                                            },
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
                    ) { innerPadding ->
                        Row(
                            modifier = Modifier
                                .fillMaxSize()
                                .padding(innerPadding)
                        ) {
                            if (useRail) {
                                NavigationRail(containerColor = EspressoDark) {
                                    CustomerTab.entries.forEach { tab ->
                                        NavigationRailItem(
                                            selected = activeTab == tab,
                                            onClick = { activeTab = tab },
                                            icon = {
                                                if (tab == CustomerTab.CART && cartCount > 0) {
                                                    BadgedBox(badge = { Badge { Text("$cartCount") } }) {
                                                        Icon(tab.icon, contentDescription = tab.label)
                                                    }
                                                } else {
                                                    Icon(tab.icon, contentDescription = tab.label)
                                                }
                                            },
                                            label = { Text(tab.label, color = CreamIvory) }
                                        )
                                    }
                                }
                            }

                            Box(modifier = Modifier.weight(1f).fillMaxSize()) {
                                when (activeTab) {
                                    CustomerTab.HOME -> CustomerHomeScreen(
                                        profile = profile,
                                        popularItems = popularItems,
                                        onExploreMenu = { activeTab = CustomerTab.MENU },
                                        onBookTable = { activeTab = CustomerTab.RESERVE },
                                        onOpenAbout = { appMode = AppMode.ABOUT_US },
                                        onOpenContact = { appMode = AppMode.CONTACT_MAP },
                                        onAddToCart = viewModel::addToCart,
                                        onMessage = viewModel::showMessage
                                    )
                                    CustomerTab.MENU -> CustomerMenuScreen(
                                        menuState = menuState,
                                        cart = cart,
                                        onAddToCart = viewModel::addToCart,
                                        onDecrement = viewModel::decrementCartItem,
                                        onGoToCart = { activeTab = CustomerTab.CART }
                                    )
                                    CustomerTab.CART -> CustomerCartCheckoutScreen(
                                        cart = cart,
                                        profile = profile,
                                        userProfile = userProfile,
                                        defaultUserName = viewModel.currentUserName,
                                        onAddItem = viewModel::addToCart,
                                        onDecrementItem = viewModel::decrementCartItem,
                                        onRemoveItem = viewModel::removeFromCart,
                                        onBrowseMenu = { activeTab = CustomerTab.MENU },
                                        onPlaceOrder = { name, phone, addr, type, table, pay, usePts, notes ->
                                            viewModel.placeOrder(
                                                customerName = name,
                                                customerPhone = phone,
                                                deliveryAddress = addr,
                                                orderType = type,
                                                tableNumber = table,
                                                paymentMethod = pay,
                                                useLoyaltyDiscount = usePts,
                                                notes = notes,
                                                onSuccess = { activeTab = CustomerTab.ACCOUNT }
                                            )
                                        }
                                    )
                                    CustomerTab.RESERVE -> CustomerReservationsScreen(
                                        profile = profile,
                                        userProfile = userProfile,
                                        defaultUserName = viewModel.currentUserName,
                                        reservationsState = myReservationsState,
                                        onBookReservation = viewModel::createReservation,
                                        onCancelReservation = viewModel::cancelReservation
                                    )
                                    CustomerTab.ACCOUNT -> CustomerAccountOrdersScreen(
                                        userEmail = viewModel.currentUserEmail,
                                        defaultUserName = viewModel.currentUserName,
                                        userProfile = userProfile,
                                        ordersState = myOrdersState,
                                        onSaveProfile = viewModel::saveCustomerProfile,
                                        onCancelOrder = viewModel::cancelOrder,
                                        onReorder = { order ->
                                            viewModel.reorderPastOrder(order, allMenuItems)
                                            activeTab = CustomerTab.CART
                                        },
                                        onOpenAbout = { appMode = AppMode.ABOUT_US },
                                        onOpenContact = { appMode = AppMode.CONTACT_MAP },
                                        onOpenAdminPortal = { appMode = AppMode.ADMIN_PORTAL },
                                        onSignOut = onSignOut
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }

        if (appMode != AppMode.CUSTOMER) {
            SnackbarHost(
                hostState = snackbarHostState,
                modifier = Modifier.align(Alignment.BottomCenter).padding(16.dp)
            )
        }
    }
}
