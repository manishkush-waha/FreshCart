package com.grocery.app.admin.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class AnalyticsResponse {
    private long totalUsers;
    private long totalProducts;
    private long totalOrders;
    private double totalRevenue;
    private List<DailySalesPoint> dailySales;
    private List<TopProductPoint> topProducts;

    @Data
    @Builder
    public static class DailySalesPoint {
        private String date;
        private double revenue;
    }

    @Data
    @Builder
    public static class TopProductPoint {
        private Long productId;
        private String productName;
        private long quantitySold;
    }
}
