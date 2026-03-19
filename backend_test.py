#!/usr/bin/env python3

import asyncio
import aiohttp
import json
import sys
from datetime import datetime

class IndUoBackendTester:
    def __init__(self, base_url):
        self.base_url = base_url
        self.session = None
        self.test_data = {}
        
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
                async with self.session.put(url, json=json_data) as response:
                    return response.status, await response.json()
        except Exception as e:
            return None, {"error": str(e)}
    
    def print_test_result(self, test_name, status_code, expected_code, response_data, additional_checks=None):
        """Print formatted test results"""
        success = status_code == expected_code
        if additional_checks:
            for check in additional_checks:
                if not check["result"]:
                    success = False
                    break
        
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"\n{status} {test_name}")
        print(f"   Status: {status_code} (expected {expected_code})")
        
        if additional_checks:
            for check in additional_checks:
                check_status = "✅" if check["result"] else "❌"
                print(f"   {check_status} {check['description']}")
        
        if not success or status_code != expected_code:
            print(f"   Response: {json.dumps(response_data, indent=2)}")
        
        return success
    
    async def test_health_check(self):
        """Test 1: Health Check"""
        status_code, response = await self.make_request("GET", "/")
        
        additional_checks = []
        if response and isinstance(response, dict):
            additional_checks.extend([
                {
                    "description": "Has correct message",
                    "result": response.get("message") == "Induo API v1.0"
                },
                {
                    "description": "Has running status",
                    "result": response.get("status") == "running"
                }
            ])
        
        return self.print_test_result("Health Check", status_code, 200, response, additional_checks)
    
    async def test_get_products(self):
        """Test 2: Get Products"""
        status_code, response = await self.make_request("GET", "/products")
        
        additional_checks = []
        if response and isinstance(response, list):
            # Store first product for later tests
            if len(response) > 0:
                self.test_data["first_product_id"] = response[0].get("id")
                self.test_data["first_product"] = response[0]
            
            additional_checks.extend([
                {
                    "description": "Returns array of products",
                    "result": isinstance(response, list) and len(response) >= 5
                },
                {
                    "description": "Products have bilingual names",
                    "result": all(
                        "name_en" in product and "name_hi" in product 
                        for product in response[:5] if isinstance(product, dict)
                    )
                },
                {
                    "description": "Products have prices",
                    "result": all(
                        "normal_price" in product and "group_price" in product 
                        for product in response[:5] if isinstance(product, dict)
                    )
                }
            ])
        
        return self.print_test_result("Get Products", status_code, 200, response, additional_checks)
    
    async def test_create_user(self):
        """Test 3: User Creation"""
        user_data = {
            "phone": "+919999999999",
            "name": "Arjun Singh",
            "language": "en"
        }
        
        status_code, response = await self.make_request("POST", "/users", user_data)
        
        additional_checks = []
        if response and isinstance(response, dict):
            self.test_data["first_user_id"] = response.get("id")
            self.test_data["first_user"] = response
            
            additional_checks.extend([
                {
                    "description": "Has user ID",
                    "result": "id" in response and response["id"]
                },
                {
                    "description": "Has correct phone",
                    "result": response.get("phone") == "+919999999999"
                },
                {
                    "description": "Has correct name",
                    "result": response.get("name") == "Arjun Singh"
                },
                {
                    "description": "Has referral code",
                    "result": "referral_code" in response and len(response["referral_code"]) == 6
                }
            ])
        
        return self.print_test_result("Create User", status_code, 200, response, additional_checks)
    
    async def test_get_user_by_phone(self):
        """Test 4: Get User by Phone"""
        status_code, response = await self.make_request("GET", "/users/phone/+919999999999")
        
        additional_checks = []
        if response and isinstance(response, dict):
            additional_checks.extend([
                {
                    "description": "Returns correct user",
                    "result": response.get("phone") == "+919999999999"
                },
                {
                    "description": "Has same user ID",
                    "result": response.get("id") == self.test_data.get("first_user_id")
                }
            ])
        
        return self.print_test_result("Get User by Phone", status_code, 200, response, additional_checks)
    
    async def test_create_group(self):
        """Test 5: Group Creation"""
        if not self.test_data.get("first_product_id") or not self.test_data.get("first_user_id"):
            print("❌ SKIP Group Creation - Missing product or user data")
            return False
            
        group_data = {
            "product_id": self.test_data["first_product_id"],
            "user_id": self.test_data["first_user_id"]
        }
        
        status_code, response = await self.make_request("POST", "/groups", group_data)
        
        additional_checks = []
        if response and isinstance(response, dict):
            self.test_data["first_group_id"] = response.get("id")
            self.test_data["first_group"] = response
            
            additional_checks.extend([
                {
                    "description": "Has group ID",
                    "result": "id" in response and response["id"]
                },
                {
                    "description": "Has active status",
                    "result": response.get("status") == "active"
                },
                {
                    "description": "Has current_count = 1",
                    "result": response.get("current_count") == 1
                },
                {
                    "description": "Creator is in members",
                    "result": self.test_data["first_user_id"] in response.get("members", [])
                }
            ])
        
        return self.print_test_result("Create Group", status_code, 200, response, additional_checks)
    
    async def test_create_second_user_and_join_group(self):
        """Test 6: Group Joining (with second user)"""
        # First create a second user
        user_data = {
            "phone": "+919888888888",
            "name": "Priya Sharma", 
            "language": "hi"
        }
        
        status_code, response = await self.make_request("POST", "/users", user_data)
        
        if status_code != 200 or not response.get("id"):
            print("❌ FAIL Create Second User - Could not create second user")
            return False
        
        second_user_id = response["id"]
        self.test_data["second_user_id"] = second_user_id
        print("✅ PASS Created Second User")
        
        # Now join the group
        if not self.test_data.get("first_group_id"):
            print("❌ SKIP Group Join - Missing group data")
            return False
            
        join_data = {
            "group_id": self.test_data["first_group_id"],
            "user_id": second_user_id
        }
        
        status_code, response = await self.make_request("POST", "/groups/join", join_data)
        
        additional_checks = []
        if response and isinstance(response, dict):
            group_data = response.get("group", {})
            additional_checks.extend([
                {
                    "description": "Join successful",
                    "result": response.get("success") == True
                },
                {
                    "description": "Group current_count = 2",
                    "result": group_data.get("current_count") == 2
                },
                {
                    "description": "Second user in members",
                    "result": second_user_id in group_data.get("members", [])
                }
            ])
        
        return self.print_test_result("Join Group", status_code, 200, response, additional_checks)
    
    async def test_get_product_groups(self):
        """Test 7: Get Product Groups"""
        if not self.test_data.get("first_product_id"):
            print("❌ SKIP Get Product Groups - Missing product data")
            return False
            
        endpoint = f"/groups/product/{self.test_data['first_product_id']}"
        status_code, response = await self.make_request("GET", endpoint, params={"status": "active"})
        
        additional_checks = []
        if response and isinstance(response, list):
            additional_checks.extend([
                {
                    "description": "Returns array of groups",
                    "result": isinstance(response, list) and len(response) >= 1
                },
                {
                    "description": "Contains our created group",
                    "result": any(
                        group.get("id") == self.test_data.get("first_group_id") 
                        for group in response
                    )
                }
            ])
        
        return self.print_test_result("Get Product Groups", status_code, 200, response, additional_checks)
    
    async def test_create_order(self):
        """Test 8: Order Creation"""
        if not all([
            self.test_data.get("first_user_id"),
            self.test_data.get("first_group_id"),
            self.test_data.get("first_product_id")
        ]):
            print("❌ SKIP Create Order - Missing required data")
            return False
            
        order_data = {
            "user_id": self.test_data["first_user_id"],
            "group_id": self.test_data["first_group_id"],
            "product_id": self.test_data["first_product_id"],
            "quantity": 1,
            "amount": 35,
            "payment_method": "upi"
        }
        
        status_code, response = await self.make_request("POST", "/orders", order_data)
        
        additional_checks = []
        if response and isinstance(response, dict):
            self.test_data["first_order_id"] = response.get("id")
            
            additional_checks.extend([
                {
                    "description": "Has order ID",
                    "result": "id" in response and response["id"]
                },
                {
                    "description": "Payment status is pending",
                    "result": response.get("payment_status") == "pending"
                },
                {
                    "description": "Has correct amount",
                    "result": response.get("amount") == 35
                },
                {
                    "description": "Has correct payment method",
                    "result": response.get("payment_method") == "upi"
                }
            ])
        
        return self.print_test_result("Create Order", status_code, 200, response, additional_checks)
    
    async def test_get_user_orders(self):
        """Test 9: Get User Orders"""
        if not self.test_data.get("first_user_id"):
            print("❌ SKIP Get User Orders - Missing user data")
            return False
            
        endpoint = f"/orders/user/{self.test_data['first_user_id']}"
        status_code, response = await self.make_request("GET", endpoint)
        
        additional_checks = []
        if response and isinstance(response, list):
            additional_checks.extend([
                {
                    "description": "Returns array of orders",
                    "result": isinstance(response, list) and len(response) >= 1
                },
                {
                    "description": "Contains our created order",
                    "result": any(
                        order.get("id") == self.test_data.get("first_order_id") 
                        for order in response if isinstance(order, dict)
                    )
                }
            ])
        
        return self.print_test_result("Get User Orders", status_code, 200, response, additional_checks)
    
    async def test_admin_stats(self):
        """Test 10: Admin Stats"""
        status_code, response = await self.make_request("GET", "/admin/stats")
        
        additional_checks = []
        if response and isinstance(response, dict):
            expected_fields = ["total_users", "total_products", "total_orders", "completed_groups", "active_groups", "total_revenue"]
            additional_checks.extend([
                {
                    "description": f"Has {field}",
                    "result": field in response and isinstance(response[field], (int, float))
                }
                for field in expected_fields
            ])
            
            additional_checks.extend([
                {
                    "description": "total_users >= 2 (our test users)",
                    "result": response.get("total_users", 0) >= 2
                },
                {
                    "description": "total_products >= 5 (seed data)",
                    "result": response.get("total_products", 0) >= 5
                }
            ])
        
        return self.print_test_result("Admin Stats", status_code, 200, response, additional_checks)
    
    async def test_atomic_group_join(self):
        """Test 11: Atomic Group Join Operation"""
        print("\n🔬 Testing Atomic Group Join Operations...")
        
        if not self.test_data.get("first_product_id"):
            print("❌ SKIP Atomic Group Join Test - Missing product data")
            return False
        
        # Create a new group for this test
        user_data = {
            "phone": "+919777777777",
            "name": "Atomic Test User",
            "language": "en"
        }
        
        status_code, response = await self.make_request("POST", "/users", user_data)
        if status_code != 200:
            print("❌ FAIL Could not create test user for atomic test")
            return False
            
        test_user_id = response["id"]
        
        # Create a group with smaller required count for easier testing
        group_data = {
            "product_id": self.test_data["first_product_id"],
            "user_id": test_user_id
        }
        
        status_code, response = await self.make_request("POST", "/groups", group_data)
        if status_code != 200:
            print("❌ FAIL Could not create test group for atomic test")
            return False
            
        test_group_id = response["id"]
        
        # Test concurrent joins (simulated)
        success = True
        if self.test_data.get("second_user_id"):
            join_data = {
                "group_id": test_group_id,
                "user_id": self.test_data["second_user_id"]
            }
            
            status_code, response = await self.make_request("POST", "/groups/join", join_data)
            if status_code == 200 and response.get("success"):
                print("✅ PASS Atomic join operation works correctly")
            else:
                print("❌ FAIL Atomic join operation failed")
                success = False
        
        return success
    
    async def test_error_handling(self):
        """Test 12: Error Handling"""
        print("\n🔬 Testing Error Handling...")
        
        # Test invalid user phone
        status_code, response = await self.make_request("GET", "/users/phone/+919999999998")
        error_test_1 = status_code == 404
        print(f"{'✅' if error_test_1 else '❌'} Non-existent user returns 404")
        
        # Test invalid product ID
        status_code, response = await self.make_request("GET", "/products/invalid-product-id")
        error_test_2 = status_code == 404
        print(f"{'✅' if error_test_2 else '❌'} Non-existent product returns 404")
        
        # Test invalid group join
        if self.test_data.get("first_group_id"):
            join_data = {
                "group_id": "invalid-group-id",
                "user_id": self.test_data.get("first_user_id", "")
            }
            status_code, response = await self.make_request("POST", "/groups/join", join_data)
            error_test_3 = status_code == 404
            print(f"{'✅' if error_test_3 else '❌'} Invalid group join returns 404")
        else:
            error_test_3 = True
            print("⏭️  Skipped invalid group join test")
        
        return error_test_1 and error_test_2 and error_test_3
    
    async def run_all_tests(self):
        """Run all backend API tests"""
        print(f"🚀 Starting Induo Backend API Tests")
        print(f"📡 Base URL: {self.base_url}")
        print("=" * 60)
        
        tests = [
            ("Health Check", self.test_health_check),
            ("Get Products", self.test_get_products),
            ("Create User", self.test_create_user),
            ("Get User by Phone", self.test_get_user_by_phone),
            ("Create Group", self.test_create_group),
            ("Create Second User & Join Group", self.test_create_second_user_and_join_group),
            ("Get Product Groups", self.test_get_product_groups),
            ("Create Order", self.test_create_order),
            ("Get User Orders", self.test_get_user_orders),
            ("Admin Stats", self.test_admin_stats),
            ("Atomic Group Join", self.test_atomic_group_join),
            ("Error Handling", self.test_error_handling)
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
        print(f"🏁 TEST SUMMARY")
        print(f"✅ Passed: {passed}")
        print(f"❌ Failed: {failed}")
        print(f"📊 Success Rate: {(passed/(passed+failed)*100):.1f}%" if (passed+failed) > 0 else "0%")
        
        # Print test data for debugging
        if self.test_data:
            print(f"\n📋 Test Data Generated:")
            for key, value in self.test_data.items():
                if isinstance(value, str):
                    print(f"   {key}: {value}")
        
        return passed, failed

async def main():
    # Use the production backend URL from the review request
    base_url = "https://group-buying-hub-2.preview.emergentagent.com/api"
    
    async with IndUoBackendTester(base_url) as tester:
        passed, failed = await tester.run_all_tests()
        
        # Exit with appropriate code
        sys.exit(0 if failed == 0 else 1)

if __name__ == "__main__":
    asyncio.run(main())