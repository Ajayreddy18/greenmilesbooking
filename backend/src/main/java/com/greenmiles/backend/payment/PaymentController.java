package com.greenmiles.backend.payment;

import com.greenmiles.backend.common.ApiResponse;
import com.greenmiles.backend.payment.dto.CreateOrderRequest;
import com.greenmiles.backend.payment.dto.CreateOrderResponse;
import org.json.JSONObject;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/payments")
public class PaymentController {

    private final RazorpayService razorpayService;

    public PaymentController(
            RazorpayService razorpayService
    ) {
        this.razorpayService = razorpayService;
    }

    @PostMapping("/create-order")
    public ResponseEntity<ApiResponse<CreateOrderResponse>>
    createOrder(
            @RequestBody CreateOrderRequest request
    ) throws Exception {

        CreateOrderResponse response =
                razorpayService.createOrder(
                        request
                );

        return ResponseEntity.ok(
                ApiResponse.ok(
                        "Order created",
                        response
                )
        );
    }
}