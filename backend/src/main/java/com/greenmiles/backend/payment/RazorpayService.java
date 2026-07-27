package com.greenmiles.backend.payment;

import com.greenmiles.backend.payment.dto.CreateOrderRequest;
import com.greenmiles.backend.payment.dto.CreateOrderResponse;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class RazorpayService {

    @Value("${razorpay.key.id}")
    private String keyId;

    @Value("${razorpay.key.secret}")
    private String keySecret;

    public String getkey() {
        return keyId;
    }

    public CreateOrderResponse createOrder(CreateOrderRequest request)
            throws Exception {

        RazorpayClient client =
                new RazorpayClient(keyId, keySecret);

        JSONObject options = new JSONObject();

        options.put(
                "amount",
                request.amount() * 100
        );

        options.put(
                "currency",
                "INR"
        );

        options.put(
                "receipt",
                "ride_" + System.currentTimeMillis()
        );

        Order order =
                client.orders.create(options);

        return new CreateOrderResponse(
                order.get("id").toString(),
                Integer.parseInt(order.get("amount").toString()),
                order.get("currency").toString(),
                keyId
        );
    }
}