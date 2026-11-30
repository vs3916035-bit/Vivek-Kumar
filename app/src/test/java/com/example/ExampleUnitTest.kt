package com.example

import com.example.data.SampleData
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class ExampleUnitTest {
    @Test
    fun parseCsvMenu_parsesHeaderAndRowsCorrectly() {
        val csv = """
            Name,Category,Price,HindiName,Description,Veg
            Saffron Gulab Jamun,Cakes & Pastries,95,केसर गुलाब जामुन,Warm khoya dumplings,true
            Mutton Rogan Josh,Tandoor & Curries,380,मटन रोगन जोश,Slow-cooked Kashmiri curry,false
        """.trimIndent()

        val parsed = SampleData.parseCsvOrTextMenu(csv)
        assertEquals(2, parsed.size)
        assertEquals("Saffron Gulab Jamun", parsed[0].name)
        assertEquals("Cakes & Pastries", parsed[0].category)
        assertEquals(95.0, parsed[0].price, 0.01)
        assertTrue(parsed[0].veg)
        assertEquals("Tandoor & Curries", parsed[1].category)
        assertEquals(380.0, parsed[1].price, 0.01)
        assertFalse(parsed[1].veg)
    }

    @Test
    fun initialCatalog_hasValidPositivePricesAndUniqueIds() {
        val items = SampleData.initialMenuItems
        assertTrue(items.size >= 10)
        assertEquals(items.size, items.map { it.id }.toSet().size)
        assertTrue(items.all { it.price > 0.0 && it.name.isNotBlank() })
    }
}
