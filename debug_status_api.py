#!/usr/bin/env python3

import asyncio
import aiohttp
import json

async def debug_status_updates():
    base_url = "https://group-buying-hub-2.preview.emergentagent.com/api"
    
    async with aiohttp.ClientSession() as session:
        # First create a test order to update
        # Create user
        user_data = {
            "phone": "+919876543299",
            "name": "Debug Test User",
            "language": "en"
        }
        
        async with session.post(f"{base_url}/users", json=user_data) as response:
            user = await response.json()
            print(f"Created user: {user.get('id')}")
        
        # Get first product
        async with session.get(f"{base_url}/products") as response:
            products = await response.json()
            product = products[0]
            print(f"Using product: {product.get('id')}")
        
        # Create group
        group_data = {
            "product_id": product["id"],
            "user_id": user["id"]
        }
        
        async with session.post(f"{base_url}/groups", json=group_data) as response:
            group = await response.json()
            print(f"Created group: {group.get('id')}")
        
        # Create order
        order_data = {
            "user_id": user["id"],
            "group_id": group["id"],
            "product_id": product["id"],
            "quantity": 1,
            "amount": 50,
            "payment_method": "upi"
        }
        
        async with session.post(f"{base_url}/orders", json=order_data) as response:
            order = await response.json()
            order_id = order.get("id")
            print(f"Created order: {order_id}")
        
        # Test payment status update - checking the API signature
        print("\n=== Testing Payment Status Update ===")
        
        # Try different ways to call the payment status update
        # Method 1: Pass status in URL params
        async with session.put(f"{base_url}/orders/{order_id}/payment-status?status=verified") as response:
            status = response.status
            try:
                result = await response.json()
            except:
                result = await response.text()
            print(f"Method 1 (URL param): Status {status}, Response: {result}")
        
        # Method 2: Pass status in request body
        async with session.put(f"{base_url}/orders/{order_id}/payment-status", json={"status": "verified"}) as response:
            status = response.status
            try:
                result = await response.json()
            except:
                result = await response.text()
            print(f"Method 2 (JSON body): Status {status}, Response: {result}")
        
        # Method 3: Pass status as form data
        async with session.put(f"{base_url}/orders/{order_id}/payment-status", data={"status": "verified"}) as response:
            status = response.status
            try:
                result = await response.json()
            except:
                result = await response.text()
            print(f"Method 3 (form data): Status {status}, Response: {result}")
        
        print("\n=== Testing Delivery Status Update ===")
        
        # Get pickup points
        async with session.get(f"{base_url}/pickup-points") as response:
            pickup_points = await response.json()
            pickup_point_id = pickup_points[0]["id"] if pickup_points else None
            print(f"Using pickup point: {pickup_point_id}")
        
        # Try different ways to call the delivery status update
        # Method 1: URL params
        url = f"{base_url}/orders/{order_id}/delivery-status?status=assigned"
        if pickup_point_id:
            url += f"&pickup_point_id={pickup_point_id}"
        
        async with session.put(url) as response:
            status = response.status
            try:
                result = await response.json()
            except:
                result = await response.text()
            print(f"Method 1 (URL params): Status {status}, Response: {result}")
        
        # Method 2: JSON body
        delivery_data = {"status": "assigned"}
        if pickup_point_id:
            delivery_data["pickup_point_id"] = pickup_point_id
        
        async with session.put(f"{base_url}/orders/{order_id}/delivery-status", json=delivery_data) as response:
            status = response.status
            try:
                result = await response.json()
            except:
                result = await response.text()
            print(f"Method 2 (JSON body): Status {status}, Response: {result}")

if __name__ == "__main__":
    asyncio.run(debug_status_updates())