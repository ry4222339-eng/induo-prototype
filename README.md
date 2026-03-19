# 🛒 Induo - Social Commerce Platform

**Buy Together, Save More!**

Induo is a mobile-first social commerce platform inspired by Pinduoduo, designed specifically for India. Users get cheaper prices when they buy together, with viral social sharing driving growth.

## 🎯 Core Features

### ✅ Implemented

1. **Authentication System**
   - Phone number OTP login (Firebase-ready, currently mock for development)
   - Bilingual support (English & Hindi)
   - User profile management

2. **Product System**
   - Browse products with dual pricing (normal vs group price)
   - View detailed product information
   - Category-wise product listing
   - Infinite scroll product feed

3. **Group Buying Engine** (CORE FEATURE)
   - Create new groups for products
   - Join existing groups
   - Real-time group member tracking
   - Atomic operations to prevent race conditions
   - 24-hour group expiry
   - Auto-complete when group is full

4. **Social Sharing**
   - WhatsApp deep link integration
   - Pre-filled bilingual share messages
   - Share group links with friends
   - Track group progress

5. **Payment System**
   - **UPI Payment** with your UPI ID: `ry4222339@okicici`
   - QR code generation for UPI payments
   - Cash on Delivery (COD) option
   - Admin verification system

6. **Order Management**
   - Place orders from completed groups
   - Track order status (payment & delivery)
   - Order history
   - Payment status tracking

7. **Admin Dashboard**
   - Real-time statistics
   - Product management
   - Order verification
   - Pickup point management

8. **Bilingual UI**
   - Full Hindi and English support
   - Language switcher in profile
   - All user-facing text translated

## 🏗️ Architecture

```
├── Backend (FastAPI + MongoDB)
│   ├── User management
│   ├── Product CRUD
│   ├── Group buying logic (atomic operations)
│   ├── Order system
│   ├── Payment verification
│   └── Admin APIs
│
└── Frontend (Expo + React Native)
    ├── Auth flow
    ├── Product browsing
    ├── Group creation/joining
    ├── Payment screens
    ├── Order tracking
    └── Admin panel
```

## 📱 App Structure

```
(auth)/
  ├── login.tsx          # Phone number input
  ├── verify.tsx         # OTP verification
  └── complete-profile.tsx  # Name & language selection

(tabs)/
  ├── home.tsx          # Product feed
  ├── groups.tsx        # My groups
  ├── orders.tsx        # Order history
  └── profile.tsx       # User profile

product/
  └── [id].tsx          # Product detail + group buying

payment/
  └── [groupId].tsx     # UPI & COD payment

admin/
  └── dashboard.tsx     # Admin panel
```

## 🚀 Getting Started

### Backend Setup

1. MongoDB is already running
2. Backend API is available at: `https://group-buying-hub-2.preview.emergentagent.com/api`
3. Sample data is already seeded

### Frontend Setup

1. Expo is running on port 3000
2. Access via: `https://group-buying-hub-2.preview.emergentagent.com`
3. Mobile QR code available in Expo Dev Tools

### Test the App

1. **Login Flow:**
   - Enter any 10-digit phone number
   - Enter any 6-digit OTP (mock mode)
   - Complete profile with name and language

2. **Browse Products:**
   - See 5 sample products (vegetables & grocery)
   - View dual pricing (normal vs group)

3. **Create/Join Group:**
   - Click on any product
   - Create a new group
   - Share on WhatsApp
   - Or join existing groups

4. **Complete Purchase:**
   - When group is complete, proceed to payment
   - Choose UPI or COD
   - For UPI: Scan QR or use UPI ID: `ry4222339@okicici`
   - Place order

5. **Admin Panel:**
   - Currently accessible from home screen
   - View stats, manage products, orders

## 📊 Database Collections

```javascript
users
  - id, phone, name, language, referral_code, rewards

products
  - id, name (en/hi), description (en/hi), image_base64
  - normal_price, group_price, group_size
  - category, unit, stock, active

groups
  - id, product_id, created_by, members[]
  - required_count, current_count, status
  - expires_at

orders
  - id, user_id, group_id, product_id
  - quantity, amount, payment_method
  - payment_status, delivery_status
  - pickup_point_id

pickup_points
  - id, name, address, village
  - agent_name, agent_phone, active
```

## 🔐 Payment Configuration

**UPI Details:**
- UPI ID: `ry4222339@okicici`
- QR Code: Auto-generated with amount
- Payment verification: Manual admin verification
- COD: Available for all orders

## 🌟 Key Features Highlights

### Group Buying Logic
- **Thread-safe**: Uses MongoDB atomic operations
- **Race condition prevention**: Prevents duplicate joins
- **Auto-expiry**: 24-hour timer for groups
- **Progress tracking**: Real-time member count

### Social Sharing
- **WhatsApp Integration**: Direct share with pre-filled message
- **Deep Links**: Join groups via shared links
- **Bilingual Messages**: Auto-translated share text

### Mobile-First Design
- **Large touch targets**: 44px+ for all buttons
- **Bottom navigation**: Easy thumb access
- **Infinite scroll**: Smooth product browsing
- **Pull to refresh**: All list screens

## 📝 API Endpoints

### Users
- `POST /api/users` - Create/get user
- `GET /api/users/{user_id}` - Get user details
- `GET /api/users/phone/{phone}` - Get user by phone

### Products
- `GET /api/products` - List products
- `GET /api/products/{product_id}` - Get product
- `POST /api/products` - Create product (admin)

### Groups
- `POST /api/groups` - Create group
- `POST /api/groups/join` - Join group
- `GET /api/groups/{group_id}` - Get group
- `GET /api/groups/product/{product_id}` - Get product groups
- `GET /api/groups/user/{user_id}` - Get user groups

### Orders
- `POST /api/orders` - Create order
- `GET /api/orders/user/{user_id}` - User orders
- `GET /api/orders` - All orders (admin)
- `PUT /api/orders/{order_id}/payment-status` - Update payment
- `PUT /api/orders/{order_id}/delivery-status` - Update delivery

### Admin
- `GET /api/admin/stats` - Dashboard statistics

## 🎨 Design System

**Colors:**
- Primary: `#FF6B35` (Orange)
- Success: `#4CAF50` (Green)
- WhatsApp: `#25D366` (Green)
- Background: `#f8f8f8` (Light Gray)

**Typography:**
- Headings: Bold, 20-32px
- Body: Regular, 16px
- Labels: 14px
- Small: 12px

## 🔄 User Flow

```
1. Open App → Login Screen
2. Enter Phone → Verify OTP
3. Complete Profile → Home Screen
4. Browse Products → Product Detail
5. Create/Join Group → Share on WhatsApp
6. Group Complete → Payment Screen
7. Choose UPI/COD → Place Order
8. Track Order → Order History
```

## 🚀 Production Readiness

**Completed:**
- ✅ Mobile-responsive design
- ✅ Bilingual support
- ✅ Group buying with race condition handling
- ✅ Payment integration (UPI + COD)
- ✅ Order tracking
- ✅ Admin dashboard
- ✅ Social sharing

**Recommended for Production:**
- [ ] Enable real Firebase Phone Auth
- [ ] Add image upload for products
- [ ] Implement automated payment verification
- [ ] Add delivery tracking
- [ ] Enable push notifications
- [ ] Add referral rewards system
- [ ] Implement flash deals
- [ ] Add pickup point selection
- [ ] Create admin product management UI

## 📦 Sample Data

**5 Products Available:**
1. Fresh Potatoes (₹50 → ₹35)
2. Fresh Tomatoes (₹60 → ₹40)
3. Fresh Onions (₹40 → ₹28)
4. Basmati Rice (₹180 → ₹150)
5. Wheat Flour (₹45 → ₹35)

**2 Pickup Points:**
1. Main Market Pickup
2. Village Center Point

## 🔧 Technical Stack

**Frontend:**
- Expo 54
- React Native 0.81
- React Navigation 7
- TypeScript
- Zustand (state management)
- Firebase (auth ready)
- QR Code generation

**Backend:**
- FastAPI
- MongoDB (Motor async driver)
- Pydantic models
- Environment variables

## 📱 Test URLs

- **Frontend:** https://group-buying-hub-2.preview.emergentagent.com
- **Backend API:** https://group-buying-hub-2.preview.emergentagent.com/api
- **API Docs:** https://group-buying-hub-2.preview.emergentagent.com/api/docs

## 🎯 Next Steps

1. **Test on Real Device:**
   - Scan QR code in Expo Dev Tools
   - Test complete user flow
   - Verify WhatsApp sharing

2. **Enable Firebase:**
   - Replace mock OTP with real Firebase
   - Add service account JSON
   - Enable Phone Auth in Firebase Console

3. **Add Real Product Images:**
   - Upload product photos
   - Convert to base64
   - Update database

4. **Launch:**
   - Deploy to production
   - Configure domain
   - Set up analytics
   - Enable push notifications

---

**Built with ❤️ for Indian Markets**

*Induo - Where Shopping Becomes Social*
