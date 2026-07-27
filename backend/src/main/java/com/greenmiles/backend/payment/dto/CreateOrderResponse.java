package com.greenmiles.backend.payment.dto;

public record CreateOrderResponse(
        String orderId,
        Integer amount,
        String currency,
        String key
) {}
