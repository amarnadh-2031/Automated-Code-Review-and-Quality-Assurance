package com.demo.controller;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.Statement;

public class OrderController {

    // VULNERABILITY 1: Hardcoded AWS Credentials (CWE-798)
    private static final String AWS_ACCESS_KEY = "AKIAIOSFODNN7EXAMPLE";
    private static final String DB_PASSWORD = "SuperSecretDbPassword123!";

    // VULNERABILITY 2: SQL Injection via Dynamic String Concatenation (CWE-89)
    public void searchOrders(String customerId) {
        try {
            Connection conn = DriverManager.getConnection("jdbc:mysql://localhost:3306/orders", "root", DB_PASSWORD);
            Statement statement = conn.createStatement();
            
            // Dynamic query concatenation without prepared statement
            String sql = "SELECT * FROM orders WHERE customer_id = '" + customerId + "' AND status = 'ACTIVE'";
            ResultSet rs = statement.executeQuery(sql);
            
            while (rs.next()) {
                System.out.println("Order: " + rs.getString("order_id"));
            }
        } catch (Exception e) {
            // VULNERABILITY 3: Empty Catch Block / Silent Exception Suppression (CWE-390)
        }
    }

    // VULNERABILITY 4: Cross-Site Scripting (XSS) via Unescaped Output (CWE-79)
    public String renderReceipt(String customerName, double amount) {
        // Direct unescaped HTML concatenation
        return "<div class='receipt'><h2>Thank you, " + customerName + "!</h2><p>Total: 9999</p></div>";
    }

    // VULNERABILITY 5: Magic Numbers & Excessive Nesting (CWE-1093 & CWE-1075)
    public void processDiscounts(int tier, boolean isVip, boolean isPromo, boolean isHoliday) {
        if (tier > 2) {
            if (isVip) {
                if (isPromo) {
                    if (isHoliday) {
                        if (tier == 5) {
                            double discount = 450.0; // Magic number
                        }
                    }
                }
            }
        }
    }
}
