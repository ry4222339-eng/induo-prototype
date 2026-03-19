#!/usr/bin/env python3

import asyncio
import aiohttp
import json
import sys
from datetime import datetime

class AdditionalIndUoTester:
    def __init__(self, base_url):
        self.base_url = base_url
        self.session = None
        
    async def __aenter__(self):
        self.session = aiohttp.ClientSession()
        return self
        
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        if self.session:
            await self.session.close()
    
    async def make_request(self, method, endpoint, json_data=None, params=None):
        """Make HTTP request with error handling"""
        url = f"{self.base_url}{endpoint}"
        try:
            if method.upper() == "GET":
                async with self.session.get(url, params=params) as response:
                    return response.status, await response.json()
            elif method.upper() == "POST":
                async with self.session.post(url, json=json_data) as response:
                    return response.status, await response.json()
            elif method.upper() == "PUT":
                async with self.session.put(url, json=json_data, params=params) as response:
                    return response.status, await response.json()
        except Exception as e:
            return None, {"error": str(e)}
    
    async def test_pickup_points(self):
        """Test Pickup Points API"""
        print("🔬 Testing Pickup Points...")
        
        status_code, response = await self.make_request("GET", "/pickup-points")
        
        success = True
        if status_code == 200:
            if isinstance(response, list) and len(response) >= 2:
                print("✅ PASS Pickup Points - Returns array with >= 2 pickup points")
                print(f"   Found {len(response)} pickup points")
                for i, point in enumerate(response[:2]):
                    if isinstance(point, dict):
                        print(f"   Point {i+1}: {point.get('name', 'N/A')} - {point.get('address', 'N/A')}")
            else:
                print(f"❌ FAIL Pickup Points - Expected >= 2 points, got {len(response) if isinstance(response, list) else 'non-array'}")
                print(f"   Response: {json.dumps(response, indent=2)}")
                success = False
        else:
            print(f"❌ FAIL Pickup Points - Status: {status_code}")
            print(f"   Response: {json.dumps(response, indent=2)}")
            success = False
            
        return success
    
    async def test_payment_status_update(self):
        """Test Payment Status Update"""
        print("\n🔬 Testing Payment Status Update...")
        
        # First, get an existing order
        status_code, orders = await self.make_request("GET", "/orders")
        
        if status_code != 200 or not isinstance(orders, list) or len(orders) == 0:
            print("❌ FAIL Payment Status Update - No orders found to test with")
            return False
            
        # Use the first order
        order = orders[0]
        order_id = order.get('id')
        
        if not order_id:
            print("❌ FAIL Payment Status Update - Order has no ID")
            return False
        
        print(f"   Testing with order ID: {order_id}")
        
        # Test payment status update
        endpoint = f"/orders/{order_id}/payment-status"
        status_code, response = await self.make_request("PUT", endpoint, params={"status": "verified"})
        
        success = True
        if status_code == 200:
            if isinstance(response, dict) and response.get("success"):
                print("✅ PASS Payment Status Update - Successfully updated to 'verified'")
                updated_status = response.get("order", {}).get("payment_status")
                if updated_status == "verified":
                    print("   ✅ Payment status correctly updated in response")
                else:
                    print(f"   ⚠️  Payment status in response: {updated_status}")
            else:
                print("❌ FAIL Payment Status Update - Response indicates failure")
                print(f"   Response: {json.dumps(response, indent=2)}")
                success = False
        else:
            print(f"❌ FAIL Payment Status Update - Status: {status_code}")
            print(f"   Response: {json.dumps(response, indent=2)}")
            success = False
            
        return success
    
    async def test_delivery_status_update(self):
        """Test Delivery Status Update"""
        print("\n🔬 Testing Delivery Status Update...")
        
        # Get an existing order
        status_code, orders = await self.make_request("GET", "/orders")
        
        if status_code != 200 or not isinstance(orders, list) or len(orders) == 0:
            print("❌ FAIL Delivery Status Update - No orders found to test with")
            return False
            
        # Use the first order
        order = orders[0]
        order_id = order.get('id')
        
        if not order_id:
            print("❌ FAIL Delivery Status Update - Order has no ID")
            return False
        
        print(f"   Testing with order ID: {order_id}")
        
        # Test delivery status update
        endpoint = f"/orders/{order_id}/delivery-status"
        status_code, response = await self.make_request("PUT", endpoint, params={"status": "assigned"})
        
        success = True
        if status_code == 200:
            if isinstance(response, dict) and response.get("success"):
                print("✅ PASS Delivery Status Update - Successfully updated to 'assigned'")
                updated_status = response.get("order", {}).get("delivery_status")
                if updated_status == "assigned":
                    print("   ✅ Delivery status correctly updated in response")
                else:
                    print(f"   ⚠️  Delivery status in response: {updated_status}")
            else:
                print("❌ FAIL Delivery Status Update - Response indicates failure")
                print(f"   Response: {json.dumps(response, indent=2)}")
                success = False
        else:
            print(f"❌ FAIL Delivery Status Update - Status: {status_code}")
            print(f"   Response: {json.dumps(response, indent=2)}")
            success = False
            
        return success
    
    async def test_specific_product_by_id(self):
        """Test Get Specific Product by ID"""
        print("\n🔬 Testing Get Specific Product by ID...")
        
        # First get products list
        status_code, products = await self.make_request("GET", "/products")
        
        if status_code != 200 or not isinstance(products, list) or len(products) == 0:
            print("❌ FAIL Get Specific Product - No products found")
            return False
            
        # Test with first product
        product_id = products[0].get('id')
        if not product_id:
            print("❌ FAIL Get Specific Product - Product has no ID")
            return False
        
        print(f"   Testing with product ID: {product_id}")
        
        endpoint = f"/products/{product_id}"
        status_code, response = await self.make_request("GET", endpoint)
        
        success = True
        if status_code == 200:
            if isinstance(response, dict) and response.get("id") == product_id:
                print("✅ PASS Get Specific Product - Returns correct product")
                # Check bilingual data
                if "name_en" in response and "name_hi" in response:
                    print("   ✅ Product has bilingual names")
                else:
                    print("   ⚠️  Product missing bilingual names")
            else:
                print("❌ FAIL Get Specific Product - Incorrect product returned")
                success = False
        else:
            print(f"❌ FAIL Get Specific Product - Status: {status_code}")
            print(f"   Response: {json.dumps(response, indent=2)}")
            success = False
            
        return success
    
    async def test_get_user_by_id(self):
        """Test Get User by ID"""
        print("\n🔬 Testing Get User by ID...")
        
        # Create a user first
        user_data = {
            "phone": "+919123456789",
            "name": "Test User for ID Check",
            "language": "en"
        }
        
        status_code, user = await self.make_request("POST", "/users", user_data)
        
        if status_code != 200 or not user.get("id"):
            print("❌ FAIL Get User by ID - Could not create test user")
            return False
            
        user_id = user["id"]
        print(f"   Testing with user ID: {user_id}")
        
        # Test get user by ID
        endpoint = f"/users/{user_id}"
        status_code, response = await self.make_request("GET", endpoint)
        
        success = True
        if status_code == 200:
            if isinstance(response, dict) and response.get("id") == user_id:
                print("✅ PASS Get User by ID - Returns correct user")
                if response.get("phone") == "+919123456789":
                    print("   ✅ User data is correct")
                else:
                    print("   ⚠️  User data mismatch")
            else:
                print("❌ FAIL Get User by ID - Incorrect user returned")
                success = False
        else:
            print(f"❌ FAIL Get User by ID - Status: {status_code}")
            print(f"   Response: {json.dumps(response, indent=2)}")
            success = False
            
        return success
    
    async def run_additional_tests(self):
        """Run additional API tests from the review request"""
        print("🚀 Starting Additional Induo API Tests")
        print(f"📡 Base URL: {self.base_url}")
        print("=" * 60)
        
        tests = [
            ("Pickup Points", self.test_pickup_points),
            ("Payment Status Update", self.test_payment_status_update),
            ("Delivery Status Update", self.test_delivery_status_update),
            ("Get Specific Product by ID", self.test_specific_product_by_id),
            ("Get User by ID", self.test_get_user_by_id)
        ]
        
        passed = 0
        failed = 0
        
        for test_name, test_func in tests:
            try:
                result = await test_func()
                if result:
                    passed += 1
                else:
                    failed += 1
            except Exception as e:
                print(f"❌ FAIL {test_name} - Exception: {str(e)}")
                failed += 1
        
        print("\n" + "=" * 60)
        print(f"🏁 ADDITIONAL TESTS SUMMARY")
        print(f"✅ Passed: {passed}")
        print(f"❌ Failed: {failed}")
        print(f"📊 Success Rate: {(passed/(passed+failed)*100):.1f}%" if (passed+failed) > 0 else "0%")
        
        return passed, failed

async def main():
    base_url = "https://group-buying-hub-2.preview.emergentagent.com/api"
    
    async with AdditionalIndUoTester(base_url) as tester:
        passed, failed = await tester.run_additional_tests()
        sys.exit(0 if failed == 0 else 1)

if __name__ == "__main__":
    asyncio.run(main())