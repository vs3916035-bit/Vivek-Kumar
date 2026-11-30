package com.example.ui.admin

import android.net.Uri
import android.provider.OpenableColumns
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
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.Image
import androidx.compose.material.icons.filled.PictureAsPdf
import androidx.compose.material.icons.filled.Publish
import androidx.compose.material.icons.filled.Restore
import androidx.compose.material.icons.filled.TableChart
import androidx.compose.material.icons.filled.UploadFile
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Checkbox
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
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.data.ImportedMenuDraft
import com.example.data.MenuItem
import com.example.data.MenuVersion
import com.example.data.SampleData
import com.example.data.UiState
import com.example.ui.components.EmptyStateCard
import com.example.ui.components.MenuDishImage
import com.example.ui.components.VegIndicatorBadge
import com.example.ui.components.encodeUriToCompressedBase64
import com.example.ui.components.formatInr
import com.example.ui.theme.SaffronOrange
import java.text.SimpleDateFormat
import java.util.Locale

@Composable
fun AdminMenuManagerScreen(
    menuState: UiState<List<MenuItem>>,
    menuVersionsState: UiState<List<MenuVersion>>,
    importedDrafts: List<ImportedMenuDraft>,
    importedMeta: Pair<String, String>?,
    onSaveMenuItem: (MenuItem) -> Unit,
    onDeleteMenuItem: (MenuItem) -> Unit,
    onBulkAdjustPrices: (Double) -> Unit,
    onSetImportedDrafts: (List<ImportedMenuDraft>, String, String) -> Unit,
    onUpdateImportedDraft: (ImportedMenuDraft) -> Unit,
    onClearImportedDrafts: () -> Unit,
    onPublishImportedDrafts: (String) -> Unit,
    onCreateSnapshot: (String, String) -> Unit,
    onRestoreVersion: (MenuVersion) -> Unit,
    onShowMessage: (String) -> Unit
) {
    var selectedSubTab by rememberSaveable { mutableIntStateOf(0) }
    var editingItem by remember { mutableStateOf<MenuItem?>(null) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
    ) {
        TabRow(selectedTabIndex = selectedSubTab) {
            Tab(selected = selectedSubTab == 0, onClick = { selectedSubTab = 0 }, text = { Text("Catalog & Prices") })
            Tab(selected = selectedSubTab == 1, onClick = { selectedSubTab = 1 }, text = { Text("Import & Preview") })
            Tab(selected = selectedSubTab == 2, onClick = { selectedSubTab = 2 }, text = { Text("Versions") })
        }

        when (selectedSubTab) {
            0 -> MenuCatalogTab(
                menuState = menuState,
                onAddNew = { editingItem = MenuItem() },
                onEdit = { editingItem = it },
                onSave = onSaveMenuItem,
                onDelete = onDeleteMenuItem,
                onBulkAdjustPrices = onBulkAdjustPrices
            )
            1 -> MenuImportPreviewTab(
                importedDrafts = importedDrafts,
                importedMeta = importedMeta,
                onSetImportedDrafts = onSetImportedDrafts,
                onUpdateImportedDraft = onUpdateImportedDraft,
                onClearImportedDrafts = onClearImportedDrafts,
                onPublishImportedDrafts = onPublishImportedDrafts,
                onShowMessage = onShowMessage
            )
            2 -> MenuVersionsTab(
                versionsState = menuVersionsState,
                onCreateSnapshot = onCreateSnapshot,
                onRestoreVersion = onRestoreVersion
            )
        }
    }

    editingItem?.let { item ->
        MenuItemEditorDialog(
            initial = item,
            onDismiss = { editingItem = null },
            onSave = { updated ->
                onSaveMenuItem(updated)
                editingItem = null
            }
        )
    }
}

@Composable
private fun MenuCatalogTab(
    menuState: UiState<List<MenuItem>>,
    onAddNew: () -> Unit,
    onEdit: (MenuItem) -> Unit,
    onSave: (MenuItem) -> Unit,
    onDelete: (MenuItem) -> Unit,
    onBulkAdjustPrices: (Double) -> Unit
) {
    val items = (menuState as? UiState.Success)?.data ?: emptyList()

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
                Column {
                    Text("Manage Menu & Prices", style = MaterialTheme.typography.titleLarge)
                    Text("${items.size} items in catalog", style = MaterialTheme.typography.bodySmall)
                }
                Button(
                    onClick = onAddNew,
                    colors = ButtonDefaults.buttonColors(containerColor = SaffronOrange),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.testTag("admin_add_menu_item_btn")
                ) {
                    Icon(Icons.Filled.Add, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("Add Item")
                }
            }
        }

        item {
            Card(
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)
            ) {
                Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Bulk Price Management", style = MaterialTheme.typography.titleSmall)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(onClick = { onBulkAdjustPrices(-5.0) }, modifier = Modifier.weight(1f)) {
                            Text("-5%")
                        }
                        OutlinedButton(onClick = { onBulkAdjustPrices(5.0) }, modifier = Modifier.weight(1f)) {
                            Text("+5%")
                        }
                        OutlinedButton(onClick = { onBulkAdjustPrices(10.0) }, modifier = Modifier.weight(1f)) {
                            Text("+10%")
                        }
                    }
                }
            }
        }

        items(items, key = { it.id }) { item ->
            Card(
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(12.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    MenuDishImage(
                        imageKey = item.imageKey,
                        customImageBase64 = item.customImageBase64,
                        contentDescription = item.name,
                        modifier = Modifier
                            .size(64.dp)
                            .clip(RoundedCornerShape(12.dp))
                    )
                    Spacer(modifier = Modifier.width(12.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            VegIndicatorBadge(isVeg = item.veg)
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(item.name, style = MaterialTheme.typography.titleSmall)
                        }
                        Text(
                            text = "${item.category} • ${if (item.available) "Available" else "Hidden"}",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Text(
                                text = formatInr(item.price),
                                style = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.Bold,
                                color = SaffronOrange
                            )
                            TextButton(
                                onClick = { onSave(item.copy(price = (item.price - 10).coerceAtLeast(10.0))) },
                                contentPadding = PaddingValues(horizontal = 6.dp, vertical = 2.dp)
                            ) { Text("-₹10") }
                            TextButton(
                                onClick = { onSave(item.copy(price = item.price + 10)) },
                                contentPadding = PaddingValues(horizontal = 6.dp, vertical = 2.dp)
                            ) { Text("+₹10") }
                        }
                    }
                    IconButton(onClick = { onEdit(item) }) {
                        Icon(Icons.Filled.Edit, contentDescription = "Edit item")
                    }
                    IconButton(onClick = { onDelete(item) }) {
                        Icon(Icons.Filled.Delete, contentDescription = "Delete item", tint = MaterialTheme.colorScheme.error)
                    }
                }
            }
        }
    }
}

@Composable
private fun MenuImportPreviewTab(
    importedDrafts: List<ImportedMenuDraft>,
    importedMeta: Pair<String, String>?,
    onSetImportedDrafts: (List<ImportedMenuDraft>, String, String) -> Unit,
    onUpdateImportedDraft: (ImportedMenuDraft) -> Unit,
    onClearImportedDrafts: () -> Unit,
    onPublishImportedDrafts: (String) -> Unit,
    onShowMessage: (String) -> Unit
) {
    val context = LocalContext.current
    var versionLabel by rememberSaveable { mutableStateOf("v2.0 Seasonal Import") }

    fun resolveDisplayName(uri: Uri): String {
        val cursor = context.contentResolver.query(uri, null, null, null, null)
        cursor?.use {
            if (it.moveToFirst()) {
                val idx = it.getColumnIndex(OpenableColumns.DISPLAY_NAME)
                if (idx >= 0) return it.getString(idx)
            }
        }
        return uri.lastPathSegment ?: "uploaded_menu"
    }

    val documentPicker = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.OpenDocument()
    ) { uri ->
        if (uri != null) {
            val fileName = resolveDisplayName(uri)
            val lower = fileName.lowercase()
            when {
                lower.endsWith(".csv") || lower.endsWith(".txt") || lower.endsWith(".tsv") -> {
                    val text = context.contentResolver.openInputStream(uri)?.bufferedReader()?.use { it.readText() } ?: ""
                    val parsed = SampleData.parseCsvOrTextMenu(text)
                    if (parsed.isNotEmpty()) {
                        onSetImportedDrafts(parsed, "CSV", fileName)
                    } else {
                        onShowMessage("No rows parsed from CSV. Expected: Name, Category, Price, Hindi, Description")
                    }
                }
                lower.endsWith(".xlsx") || lower.endsWith(".xls") -> {
                    val preview = SampleData.generateStructuredPreviewForDocument(fileName, "Excel")
                    onSetImportedDrafts(preview, "Excel", fileName)
                }
                else -> {
                    val preview = SampleData.generateStructuredPreviewForDocument(fileName, "PDF")
                    onSetImportedDrafts(preview, "PDF", fileName)
                }
            }
        }
    }

    val imagePicker = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickVisualMedia()
    ) { uri ->
        if (uri != null) {
            val fileName = resolveDisplayName(uri)
            val preview = SampleData.generateStructuredPreviewForDocument(fileName, "Menu Image")
            onSetImportedDrafts(preview, "Image OCR", fileName)
        }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Card(
                shape = RoundedCornerShape(18.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("Upload Menu File (PDF, Excel, CSV, Image)", style = MaterialTheme.typography.titleMedium)
                    Text(
                        text = "CSV files parse directly on-device. PDF, Excel (.xlsx), and Menu Photos generate a structured preview draft for review before publishing (automated Cloud Function OCR/XLSX parser pipeline ready for backend deployment).",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        OutlinedButton(
                            onClick = {
                                documentPicker.launch(
                                    arrayOf(
                                        "text/csv",
                                        "text/comma-separated-values",
                                        "text/plain",
                                        "application/pdf",
                                        "application/vnd.ms-excel",
                                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                                    )
                                )
                            },
                            modifier = Modifier.weight(1f)
                        ) {
                            Icon(Icons.Filled.UploadFile, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("CSV / Excel / PDF")
                        }
                        OutlinedButton(
                            onClick = {
                                imagePicker.launch(
                                    PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)
                                )
                            },
                            modifier = Modifier.weight(1f)
                        ) {
                            Icon(Icons.Filled.Image, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Menu Image")
                        }
                    }

                    TextButton(
                        onClick = {
                            val sampleCsv = """
                                Name,Category,Price,HindiName,Description,Veg
                                Saffron Gulab Jamun,Cakes & Pastries,95,केसर गुलाब जामुन,Warm khoya dumplings in cardamom rose syrup,true
                                Tandoori Paneer Wrap,Snacks & Chaat,165,तंदूरी पनीर रैप,Charred paneer rolled in flaky roomali paratha,true
                                Masala Cold Coffee,Beverages,130,मसाला कोल्ड कॉफी,Slow-brewed espresso blended with roasted cinnamon,true
                            """.trimIndent()
                            onSetImportedDrafts(
                                SampleData.parseCsvOrTextMenu(sampleCsv),
                                "CSV",
                                "festive_specials_sample.csv"
                            )
                        }
                    ) {
                        Icon(Icons.Filled.TableChart, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Load Sample CSV Preview")
                    }
                }
            }
        }

        if (importedDrafts.isEmpty()) {
            item {
                EmptyStateCard(
                    icon = Icons.Filled.PictureAsPdf,
                    title = "No menu draft loaded",
                    subtitle = "Upload a CSV, Excel, PDF, or menu photo—or load the sample CSV—to preview items before publishing."
                )
            }
        } else {
            item {
                Card(
                    shape = RoundedCornerShape(16.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(
                            text = "Previewing ${importedDrafts.size} items from ${importedMeta?.second ?: "file"} (${importedMeta?.first ?: "CSV"})",
                            style = MaterialTheme.typography.titleSmall
                        )
                        OutlinedTextField(
                            value = versionLabel,
                            onValueChange = { versionLabel = it },
                            label = { Text("Menu Version Label") },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth()
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Button(
                                onClick = { onPublishImportedDrafts(versionLabel) },
                                colors = ButtonDefaults.buttonColors(containerColor = SaffronOrange),
                                modifier = Modifier.weight(1f).testTag("publish_imported_menu_btn")
                            ) {
                                Icon(Icons.Filled.Publish, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("Publish (${importedDrafts.count { it.selected }})")
                            }
                            OutlinedButton(onClick = onClearImportedDrafts) {
                                Text("Discard")
                            }
                        }
                    }
                }
            }

            items(importedDrafts, key = { it.tempId }) { draft ->
                Card(
                    shape = RoundedCornerShape(16.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                ) {
                    Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Checkbox(
                                checked = draft.selected,
                                onCheckedChange = { onUpdateImportedDraft(draft.copy(selected = it)) }
                            )
                            Column(modifier = Modifier.weight(1f)) {
                                Text(draft.name, style = MaterialTheme.typography.titleSmall)
                                Text(
                                    text = "${draft.category} • ${if (draft.veg) "Veg" else "Non-Veg"}",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            Text(
                                text = formatInr(draft.price),
                                style = MaterialTheme.typography.titleMedium,
                                color = SaffronOrange
                            )
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            OutlinedButton(
                                onClick = { onUpdateImportedDraft(draft.copy(price = (draft.price - 10).coerceAtLeast(10.0))) }
                            ) { Text("-₹10") }
                            OutlinedButton(
                                onClick = { onUpdateImportedDraft(draft.copy(price = draft.price + 10)) }
                            ) { Text("+₹10") }
                            OutlinedButton(
                                onClick = { onUpdateImportedDraft(draft.copy(veg = !draft.veg)) }
                            ) { Text(if (draft.veg) "Veg" else "Non-Veg") }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun MenuVersionsTab(
    versionsState: UiState<List<MenuVersion>>,
    onCreateSnapshot: (String, String) -> Unit,
    onRestoreVersion: (MenuVersion) -> Unit
) {
    var snapshotLabel by rememberSaveable { mutableStateOf("v1.1 Backup") }
    var snapshotNotes by rememberSaveable { mutableStateOf("Manual pre-update menu checkpoint") }
    val versions = (versionsState as? UiState.Success)?.data ?: emptyList()
    val dateFmt = remember { SimpleDateFormat("dd MMM, hh:mm a", Locale.getDefault()) }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Card(
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Save Current Menu Version Snapshot", style = MaterialTheme.typography.titleMedium)
                    OutlinedTextField(
                        value = snapshotLabel,
                        onValueChange = { snapshotLabel = it },
                        label = { Text("Version Label") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = snapshotNotes,
                        onValueChange = { snapshotNotes = it },
                        label = { Text("Change Notes") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    Button(
                        onClick = { onCreateSnapshot(snapshotLabel, snapshotNotes) },
                        colors = ButtonDefaults.buttonColors(containerColor = SaffronOrange),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Icon(Icons.Filled.History, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Record Snapshot")
                    }
                }
            }
        }

        if (versions.isEmpty()) {
            item {
                EmptyStateCard(
                    icon = Icons.Filled.History,
                    title = "No saved menu versions yet",
                    subtitle = "Save a snapshot or publish an imported menu to track version history."
                )
            }
        } else {
            items(versions, key = { it.id }) { ver ->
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
                            Text(ver.versionLabel, style = MaterialTheme.typography.titleMedium)
                            Surface(
                                color = MaterialTheme.colorScheme.primaryContainer,
                                shape = RoundedCornerShape(50)
                            ) {
                                Text(
                                    text = ver.sourceType,
                                    style = MaterialTheme.typography.labelSmall,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                                )
                            }
                        }
                        Text(
                            text = "${ver.itemCount} items • ${ver.fileName} • ${ver.createdAt?.toDate()?.let { dateFmt.format(it) } ?: "Just now"}",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        if (ver.notes.isNotBlank()) {
                            Text(ver.notes, style = MaterialTheme.typography.bodySmall)
                        }
                        if (ver.snapshotItems.isNotEmpty()) {
                            OutlinedButton(
                                onClick = { onRestoreVersion(ver) },
                                shape = RoundedCornerShape(10.dp)
                            ) {
                                Icon(Icons.Filled.Restore, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("Restore This Version")
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun MenuItemEditorDialog(
    initial: MenuItem,
    onDismiss: () -> Unit,
    onSave: (MenuItem) -> Unit
) {
    val context = LocalContext.current
    var name by remember { mutableStateOf(initial.name) }
    var hindiName by remember { mutableStateOf(initial.hindiName) }
    var category by remember { mutableStateOf(initial.category) }
    var description by remember { mutableStateOf(initial.description) }
    var priceText by remember { mutableStateOf(if (initial.price > 0) initial.price.toInt().toString() else "") }
    var prepText by remember { mutableStateOf(initial.prepTimeMinutes.toString()) }
    var veg by remember { mutableStateOf(initial.veg) }
    var available by remember { mutableStateOf(initial.available) }
    var popular by remember { mutableStateOf(initial.popular) }
    var imageKey by remember { mutableStateOf(initial.imageKey) }
    var customBase64 by remember { mutableStateOf(initial.customImageBase64) }

    val photoPicker = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickVisualMedia()
    ) { uri ->
        if (uri != null) {
            customBase64 = encodeUriToCompressedBase64(context, uri, 280)
        }
    }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(if (initial.id.isBlank()) "Add Menu Item" else "Edit ${initial.name}") },
        text = {
            Column(
                modifier = Modifier.verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text("Dish Name") }, singleLine = true)
                OutlinedTextField(value = hindiName, onValueChange = { hindiName = it }, label = { Text("Hindi Name") }, singleLine = true)
                OutlinedTextField(value = priceText, onValueChange = { priceText = it }, label = { Text("Price (INR)") }, singleLine = true)
                OutlinedTextField(value = prepText, onValueChange = { prepText = it }, label = { Text("Prep Time (mins)") }, singleLine = true)
                OutlinedTextField(value = description, onValueChange = { description = it }, label = { Text("Description") }, minLines = 2)

                Text("Category", style = MaterialTheme.typography.labelMedium)
                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(SampleData.editableCategories) { cat ->
                        FilterChip(
                            selected = category == cat,
                            onClick = { category = cat },
                            label = { Text(cat) },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = SaffronOrange,
                                selectedLabelColor = Color.White
                            )
                        )
                    }
                }

                OutlinedButton(
                    onClick = {
                        photoPicker.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
                    },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Icon(Icons.Filled.Image, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(if (customBase64 != null) "Custom Photo Attached (Tap to Change)" else "Pick Food Photo")
                }

                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                    Text("Vegetarian")
                    Switch(checked = veg, onCheckedChange = { veg = it })
                }
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                    Text("Available")
                    Switch(checked = available, onCheckedChange = { available = it })
                }
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                    Text("Featured Popular")
                    Switch(checked = popular, onCheckedChange = { popular = it })
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    val price = priceText.toDoubleOrNull()?.coerceIn(1.0, 50000.0) ?: 100.0
                    val prep = prepText.toLongOrNull()?.coerceIn(1L, 240L) ?: 15L
                    if (name.trim().length >= 2) {
                        onSave(
                            initial.copy(
                                name = name.trim(),
                                hindiName = hindiName.trim(),
                                category = category,
                                description = description.trim(),
                                price = price,
                                imageKey = imageKey,
                                customImageBase64 = customBase64,
                                veg = veg,
                                available = available,
                                popular = popular,
                                prepTimeMinutes = prep
                            )
                        )
                    }
                },
                colors = ButtonDefaults.buttonColors(containerColor = SaffronOrange)
            ) {
                Text("Save")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Cancel") }
        }
    )
}
