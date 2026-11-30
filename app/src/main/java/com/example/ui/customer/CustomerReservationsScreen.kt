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
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.EventSeat
import androidx.compose.material.icons.filled.Remove
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import com.example.data.RestaurantProfile
import com.example.data.TableReservation
import com.example.data.UiState
import com.example.data.UserProfile
import com.example.ui.components.EmptyStateCard
import com.example.ui.components.StatusPill
import com.example.ui.theme.SaffronOrange
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale

@Composable
fun CustomerReservationsScreen(
    profile: RestaurantProfile,
    userProfile: UserProfile?,
    defaultUserName: String,
    reservationsState: UiState<List<TableReservation>>,
    onBookReservation: (
        guestName: String,
        guestPhone: String,
        guestCount: Long,
        date: String,
        timeSlot: String,
        seating: String,
        specialRequest: String,
        onDone: () -> Unit
    ) -> Unit,
    onCancelReservation: (String) -> Unit
) {
    val dateFormat = SimpleDateFormat("dd MMM yyyy", Locale.getDefault())
    val dateOptions = rememberDateOptions(dateFormat)

    var guestName by rememberSaveable { mutableStateOf(userProfile?.displayName?.ifBlank { defaultUserName } ?: defaultUserName) }
    var guestPhone by rememberSaveable { mutableStateOf(userProfile?.phone ?: "") }
    var guestCount by rememberSaveable { mutableLongStateOf(4L) }
    var selectedDate by rememberSaveable { mutableStateOf(dateOptions.first()) }
    var selectedTime by rememberSaveable { mutableStateOf("7:30 PM") }
    var selectedSeating by rememberSaveable { mutableStateOf("Indoor Dining") }
    var specialRequest by rememberSaveable { mutableStateOf("") }

    val timeSlots = listOf("12:30 PM", "1:30 PM", "5:30 PM", "7:30 PM", "8:30 PM", "9:15 PM")
    val seatingOptions = listOf("Indoor Dining", "Bakery Lounge", "Family Booth")

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Column {
                Text("Reserve a Table", style = MaterialTheme.typography.headlineMedium)
                Text(
                    text = "Dine at ${profile.name} • ${profile.plusCode}, Dumraon",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }

        item {
            Card(
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text("Booking Details", style = MaterialTheme.typography.titleMedium)

                    OutlinedTextField(
                        value = guestName,
                        onValueChange = { guestName = it },
                        label = { Text("Guest Name") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = guestPhone,
                        onValueChange = { guestPhone = it },
                        label = { Text("Mobile Number") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth().testTag("reservation_phone_input")
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("Number of Guests", style = MaterialTheme.typography.titleSmall)
                        Surface(
                            color = MaterialTheme.colorScheme.surfaceVariant,
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                IconButton(onClick = { if (guestCount > 1) guestCount-- }) {
                                    Icon(Icons.Filled.Remove, contentDescription = "Fewer guests")
                                }
                                Text(
                                    text = "$guestCount",
                                    style = MaterialTheme.typography.titleMedium,
                                    modifier = Modifier.padding(horizontal = 8.dp)
                                )
                                IconButton(onClick = { if (guestCount < 20) guestCount++ }) {
                                    Icon(Icons.Filled.Add, contentDescription = "More guests")
                                }
                            }
                        }
                    }

                    Text("Select Date", style = MaterialTheme.typography.titleSmall)
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(dateOptions) { d ->
                            FilterChip(
                                selected = selectedDate == d,
                                onClick = { selectedDate = d },
                                label = { Text(d) },
                                leadingIcon = { Icon(Icons.Filled.CalendarMonth, contentDescription = null, modifier = Modifier.size(15.dp)) },
                                colors = FilterChipDefaults.filterChipColors(
                                    selectedContainerColor = SaffronOrange,
                                    selectedLabelColor = Color.White
                                )
                            )
                        }
                    }

                    Text("Select Time Slot", style = MaterialTheme.typography.titleSmall)
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(timeSlots) { slot ->
                            FilterChip(
                                selected = selectedTime == slot,
                                onClick = { selectedTime = slot },
                                label = { Text(slot) },
                                colors = FilterChipDefaults.filterChipColors(
                                    selectedContainerColor = SaffronOrange,
                                    selectedLabelColor = Color.White
                                )
                            )
                        }
                    }

                    Text("Seating Preference", style = MaterialTheme.typography.titleSmall)
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(seatingOptions) { seat ->
                            FilterChip(
                                selected = selectedSeating == seat,
                                onClick = { selectedSeating = seat },
                                label = { Text(seat) }
                            )
                        }
                    }

                    OutlinedTextField(
                        value = specialRequest,
                        onValueChange = { specialRequest = it },
                        label = { Text("Special Occasion / Cake Request (optional)") },
                        modifier = Modifier.fillMaxWidth()
                    )

                    Button(
                        onClick = {
                            onBookReservation(
                                guestName,
                                guestPhone,
                                guestCount,
                                selectedDate,
                                selectedTime,
                                selectedSeating,
                                specialRequest
                            ) {
                                specialRequest = ""
                            }
                        },
                        enabled = profile.acceptingReservations,
                        colors = ButtonDefaults.buttonColors(containerColor = SaffronOrange),
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(50.dp)
                            .testTag("confirm_reservation_button")
                    ) {
                        Icon(Icons.Filled.EventSeat, contentDescription = null, modifier = Modifier.size(18.dp))
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            if (profile.acceptingReservations) "Request Table Reservation"
                            else "Reservations Temporarily Paused"
                        )
                    }
                }
            }
        }

        item {
            Text("My Table Reservations", style = MaterialTheme.typography.headlineMedium)
        }

        when (reservationsState) {
            is UiState.Loading -> item { CircularProgressIndicator(color = SaffronOrange) }
            is UiState.Error -> item {
                EmptyStateCard(
                    icon = Icons.Filled.EventSeat,
                    title = "Unable to load reservations",
                    subtitle = reservationsState.message
                )
            }
            is UiState.Success -> {
                if (reservationsState.data.isEmpty()) {
                    item {
                        EmptyStateCard(
                            icon = Icons.Filled.EventSeat,
                            title = "No table reservations yet",
                            subtitle = "Reserve a cozy booth for family dinner or high-tea in Dumraon."
                        )
                    }
                } else {
                    items(reservationsState.data, key = { it.id }) { res ->
                        Card(
                            shape = RoundedCornerShape(16.dp),
                            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                        ) {
                            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        text = "${res.reservationDate} • ${res.timeSlot}",
                                        style = MaterialTheme.typography.titleMedium
                                    )
                                    StatusPill(status = res.status)
                                }
                                Text(
                                    text = "${res.guestCount} Guests • ${res.seatingPreference}",
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                if (res.tableAssigned.isNotBlank()) {
                                    Text(
                                        text = "Assigned Table: ${res.tableAssigned}",
                                        style = MaterialTheme.typography.labelLarge,
                                        color = SaffronOrange
                                    )
                                }
                                if (res.specialRequest.isNotBlank()) {
                                    Text(
                                        text = "Note: ${res.specialRequest}",
                                        style = MaterialTheme.typography.bodySmall
                                    )
                                }
                                if (res.status in listOf("Requested", "Confirmed")) {
                                    Spacer(modifier = Modifier.height(4.dp))
                                    OutlinedButton(
                                        onClick = { onCancelReservation(res.id) },
                                        shape = RoundedCornerShape(10.dp)
                                    ) {
                                        Text("Cancel Reservation")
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

private fun rememberDateOptions(format: SimpleDateFormat): List<String> {
    val list = mutableListOf<String>()
    val cal = Calendar.getInstance()
    repeat(5) { offset ->
        val c = cal.clone() as Calendar
        c.add(Calendar.DAY_OF_YEAR, offset)
        list.add(format.format(c.time))
    }
    return list
}
