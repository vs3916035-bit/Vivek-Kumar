package com.example.data

import java.util.UUID

object SampleData {
    val categories = listOf(
        "All",
        "Artisanal Bakery",
        "Cakes & Pastries",
        "Tandoor & Curries",
        "Biryani & Rice",
        "Snacks & Chaat",
        "Beverages"
    )

    val editableCategories = categories.drop(1)

    val defaultProfile = RestaurantProfile()

    val initialMenuItems: List<MenuItem> = listOf(
        MenuItem(
            id = "sample_1",
            name = "Kesar Butter Croissant",
            hindiName = "केसर बटर क्रोइसैन",
            category = "Artisanal Bakery",
            description = "27-layer French-style laminated pastry brushed with Kashmiri saffron ghee and toasted almonds.",
            price = 135.0,
            imageKey = "img_hero_bakkery",
            veg = true,
            available = true,
            popular = true,
            prepTimeMinutes = 10L,
            spiceLevel = "Sweet"
        ),
        MenuItem(
            id = "sample_2",
            name = "Dumraon Shahi Khari",
            hindiName = "डुमरांव शाही खारी",
            category = "Artisanal Bakery",
            description = "Ultra-crisp golden puff biscuits baked fresh every morning with farm butter and roasted jeera.",
            price = 110.0,
            imageKey = "img_pastry_platter",
            veg = true,
            available = true,
            popular = true,
            prepTimeMinutes = 8L,
            spiceLevel = "Mild"
        ),
        MenuItem(
            id = "sample_3",
            name = "Cardamom Pistachio Tart",
            hindiName = "इलायची पिस्ता टार्ट",
            category = "Cakes & Pastries",
            description = "Silky malai ganache infused with green cardamom on a crisp shortcrust shell topped with pistachios.",
            price = 175.0,
            imageKey = "img_pastry_platter",
            veg = true,
            available = true,
            popular = true,
            prepTimeMinutes = 10L,
            spiceLevel = "Sweet"
        ),
        MenuItem(
            id = "sample_4",
            name = "Rasmalai Tres Leches Cake",
            hindiName = "रसमलाई ट्रेस लेचेस केक",
            category = "Cakes & Pastries",
            description = "Eggless sponge soaked in saffron-cardamom milk, finished with whipped cream and rose petals.",
            price = 220.0,
            imageKey = "img_pastry_platter",
            veg = true,
            available = true,
            popular = true,
            prepTimeMinutes = 12L,
            spiceLevel = "Sweet"
        ),
        MenuItem(
            id = "sample_5",
            name = "Smoky Paneer Tikka Platter",
            hindiName = "स्मोकी पनीर टिक्का",
            category = "Tandoor & Curries",
            description = "Char-grilled malai cottage cheese marinated in hung curd, Kashmiri chili, and kasuri methi.",
            price = 285.0,
            imageKey = "img_indian_feast",
            veg = true,
            available = true,
            popular = true,
            prepTimeMinutes = 20L,
            spiceLevel = "Medium"
        ),
        MenuItem(
            id = "sample_6",
            name = "Lajij Paneer Makhani",
            hindiName = "लजीज पनीर मखनी",
            category = "Tandoor & Curries",
            description = "Velvety slow-simmered tomato & cashew gravy with soft paneer cubes, white butter, and cream.",
            price = 295.0,
            imageKey = "img_indian_feast",
            veg = true,
            available = true,
            popular = false,
            prepTimeMinutes = 22L,
            spiceLevel = "Mild"
        ),
        MenuItem(
            id = "sample_7",
            name = "Butter Garlic Tandoori Naan",
            hindiName = "बटर गार्लिक नान",
            category = "Tandoor & Curries",
            description = "Hand-stretched leavened flatbread baked in clay tandoor with roasted garlic and cultured butter.",
            price = 75.0,
            imageKey = "img_indian_feast",
            veg = true,
            available = true,
            popular = true,
            prepTimeMinutes = 10L,
            spiceLevel = "Mild"
        ),
        MenuItem(
            id = "sample_8",
            name = "Murgh Tangdi Kebab",
            hindiName = "मुर्ग टंगड़ी कबाब",
            category = "Tandoor & Curries",
            description = "Juicy spiced chicken drumsticks roasted over glowing charcoal, served with mint-coriander chutney.",
            price = 340.0,
            imageKey = "img_indian_feast",
            veg = false,
            available = true,
            popular = false,
            prepTimeMinutes = 25L,
            spiceLevel = "Spicy"
        ),
        MenuItem(
            id = "sample_9",
            name = "Awadhi Subz Dum Biryani",
            hindiName = "अवधी सब्ज़ दम बिरयानी",
            category = "Biryani & Rice",
            description = "Aged basmati rice slow-cooked in sealed handi with saffron, seasonal vegetables, and burhani raita.",
            price = 260.0,
            imageKey = "img_indian_feast",
            veg = true,
            available = true,
            popular = true,
            prepTimeMinutes = 22L,
            spiceLevel = "Medium"
        ),
        MenuItem(
            id = "sample_10",
            name = "Royal Chicken Dum Biryani",
            hindiName = "रॉयल चिकन दम बिरयानी",
            category = "Biryani & Rice",
            description = "Fragrant saffron basmati layered with tender spiced chicken, caramelized onions, and kewra aroma.",
            price = 325.0,
            imageKey = "img_indian_feast",
            veg = false,
            available = true,
            popular = true,
            prepTimeMinutes = 25L,
            spiceLevel = "Medium"
        ),
        MenuItem(
            id = "sample_11",
            name = "Bihari Litti Chokha Platter",
            hindiName = "लिट्टी चोखा थाली",
            category = "Snacks & Chaat",
            description = "Charred whole-wheat sattu balls dipped in pure desi ghee with smoky brinjal-tomato chokha.",
            price = 165.0,
            imageKey = "img_indian_feast",
            veg = true,
            available = true,
            popular = true,
            prepTimeMinutes = 18L,
            spiceLevel = "Medium"
        ),
        MenuItem(
            id = "sample_12",
            name = "Baked Samosa Puff Trio",
            hindiName = "बेक्ड समोसा पफ",
            category = "Snacks & Chaat",
            description = "Golden flaky bakery puffs stuffed with spiced Dumraon potato-pea masala and tamarind glaze.",
            price = 120.0,
            imageKey = "img_pastry_platter",
            veg = true,
            available = true,
            popular = false,
            prepTimeMinutes = 12L,
            spiceLevel = "Medium"
        ),
        MenuItem(
            id = "sample_13",
            name = "Kulhad Adrak Masala Chai",
            hindiName = "कुल्हड़ मसाला चाय",
            category = "Beverages",
            description = "Assam CTC brewed with crushed ginger, green cardamom, and cinnamon, served piping hot in clay kulhad.",
            price = 55.0,
            imageKey = "img_hero_bakkery",
            veg = true,
            available = true,
            popular = true,
            prepTimeMinutes = 6L,
            spiceLevel = "Mild"
        ),
        MenuItem(
            id = "sample_14",
            name = "Kesar Badam Thandai Shake",
            hindiName = "केसर बादाम ठंडाई",
            category = "Beverages",
            description = "Chilled stone-ground almond, fennel, rose petal, and saffron milk topped with silver varq.",
            price = 145.0,
            imageKey = "img_bakery_interior",
            veg = true,
            available = true,
            popular = false,
            prepTimeMinutes = 8L,
            spiceLevel = "Sweet"
        )
    )

    val initialStaff: List<StaffMember> = listOf(
        StaffMember(
            id = "staff_1",
            name = "Ramesh Yadav",
            role = "Waiter",
            phone = "+91 98350 11223",
            shift = "Morning",
            assignedTables = "T1, T2, T3, T4",
            active = true,
            salaryMonthly = 14500.0,
            joinedDate = "2024-06-12"
        ),
        StaffMember(
            id = "staff_2",
            name = "Suresh Tiwari",
            role = "Waiter",
            phone = "+91 98350 44556",
            shift = "Evening",
            assignedTables = "T5, T6, Family Booth",
            active = true,
            salaryMonthly = 15000.0,
            joinedDate = "2024-09-01"
        ),
        StaffMember(
            id = "staff_3",
            name = "Chef Irfan Ansari",
            role = "Pastry Baker",
            phone = "+91 99340 77889",
            shift = "Full Day",
            assignedTables = "Bakery Oven",
            active = true,
            salaryMonthly = 28000.0,
            joinedDate = "2023-11-18"
        ),
        StaffMember(
            id = "staff_4",
            name = "Priya Kumari",
            role = "Cashier",
            phone = "+91 94310 66221",
            shift = "Full Day",
            assignedTables = "Front Counter",
            active = true,
            salaryMonthly = 17000.0,
            joinedDate = "2025-01-10"
        ),
        StaffMember(
            id = "staff_5",
            name = "Vikram Singh",
            role = "Head Chef",
            phone = "+91 97080 33445",
            shift = "Full Day",
            assignedTables = "Main Tandoor Kitchen",
            active = true,
            salaryMonthly = 32000.0,
            joinedDate = "2024-02-05"
        )
    )

    fun parseCsvOrTextMenu(rawText: String): List<ImportedMenuDraft> {
        val lines = rawText.lines().map { it.trim() }.filter { it.isNotBlank() }
        if (lines.isEmpty()) return emptyList()
        val results = mutableListOf<ImportedMenuDraft>()
        lines.forEachIndexed { idx, line ->
            // Skip common CSV header row
            if (idx == 0 && (line.lowercase().contains("name") && line.lowercase().contains("price"))) {
                return@forEachIndexed
            }
            val delimiter = when {
                line.contains('\t') -> '\t'
                line.contains(';') -> ';'
                else -> ','
            }
            val cols = line.split(delimiter).map { it.trim().trim('"') }
            if (cols.size >= 2) {
                val name = cols[0].take(80)
                val maybePrice = cols.firstNotNullOfOrNull { c ->
                    c.replace("₹", "").replace("INR", "", ignoreCase = true).trim().toDoubleOrNull()
                } ?: 150.0
                val category = cols.getOrNull(1)?.takeIf { it.isNotBlank() && it.toDoubleOrNull() == null }
                    ?: "Artisanal Bakery"
                val hindi = cols.getOrNull(3)?.takeIf { it.isNotBlank() } ?: name
                val desc = cols.getOrNull(4)?.takeIf { it.isNotBlank() }
                    ?: "Freshly prepared specialty from Lajij Bakkery."
                val veg = cols.getOrNull(5)?.lowercase()?.let { it != "false" && it != "non-veg" && it != "no" }
                    ?: true
                if (name.length >= 2) {
                    results.add(
                        ImportedMenuDraft(
                            tempId = UUID.randomUUID().toString(),
                            name = name,
                            hindiName = hindi,
                            category = if (category in editableCategories) category else "Artisanal Bakery",
                            description = desc,
                            price = maybePrice.coerceIn(10.0, 25000.0),
                            veg = veg
                        )
                    )
                }
            }
        }
        return results
    }

    fun generateStructuredPreviewForDocument(fileName: String, sourceType: String): List<ImportedMenuDraft> {
        return listOf(
            ImportedMenuDraft(
                tempId = UUID.randomUUID().toString(),
                name = "Saffron Almond Biscotti",
                hindiName = "केसर बादाम बिस्कोटी",
                category = "Artisanal Bakery",
                description = "Twice-baked crunchy almond cookies imported from $fileName ($sourceType).",
                price = 180.0,
                veg = true,
                spiceLevel = "Sweet"
            ),
            ImportedMenuDraft(
                tempId = UUID.randomUUID().toString(),
                name = "Dumraon Special Veg Thali",
                hindiName = "डुमरांव स्पेशल वेज थाली",
                category = "Tandoor & Curries",
                description = "Paneer makhani, dal tadka, 2 butter naan, jeera rice, gulab jamun & raita.",
                price = 349.0,
                veg = true,
                spiceLevel = "Medium"
            ),
            ImportedMenuDraft(
                tempId = UUID.randomUUID().toString(),
                name = "Chocolate Hazelnut Pastry",
                hindiName = "चॉकलेट हेज़लनट पेस्ट्री",
                category = "Cakes & Pastries",
                description = "Rich Belgian dark chocolate mousse layered with roasted hazelnut praline.",
                price = 160.0,
                veg = true,
                spiceLevel = "Sweet"
            )
        )
    }
}
