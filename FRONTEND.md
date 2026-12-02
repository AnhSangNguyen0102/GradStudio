# FRONTEND — GradStudio (PA#3)

## 1. Team

| Full name         | Student ID |
| ----------------- | ---------- |
| Lê Hoàng Hiếu     | 24120048   |
| Lê Nguyễn Gia Huy | 24120061   |
| Nguyễn Anh Sang   | 24120131   |

## 2. How to run it

TODO

## 3. Demo accounts

| Name in examples | Role         | Display name                                              | Email                        | Password          | User ID        |
| ---------------- | ------------ | --------------------------------------------------------- | ---------------------------- | ----------------- | -------------- |
| `linh`           | `customer`   | Nguyễn Thùy Linh                                          | `linh@gradstudio.test`       | `linh-demo`       | `u-linh`       |
| `ngoc`           | `customer`   | Tôn Nữ Hoàng Bảo Ngọc · Đại diện lớp 12A3 (kỷ yếu cả lớp) | `ngoc@gradstudio.test`       | `ngoc-demo`       | `u-ngoc`       |
| `thao`           | `admin`      | Thảo                                                      | `thao@gradstudio.test`       | `thao-demo`       | `u-thao`       |
| `mai`            | `staff`      | Mai                                                       | `mai@gradstudio.test`        | `mai-demo`        | `u-mai`        |
| `tuan`           | `staff`      | Tuấn                                                      | `tuan@gradstudio.test`       | `tuan-demo`       | `u-tuan`       |
| `superadmin`     | `superadmin` | Superadmin                                                | `superadmin@gradstudio.test` | `superadmin-demo` | `u-superadmin` |

## 4. Routes

| Path                       | Steps               | Page file                                                 | Allowed roles | Protected | Owner |
| -------------------------- | ------------------- | --------------------------------------------------------- | ------------- | --------- | ----- |
| `/`                        | G1                  | `client/src/pages/public/HomePage.jsx`                    | public        | No        | Sang  |
| `/packages/:id`            | G1                  | `client/src/pages/public/PackageDetailPage.jsx`           | public        | No        | Sang  |
| `/login`                   | G2                  | `client/src/pages/public/LoginPage.jsx`                   | public        | No        | Sang  |
| `/styleguide`              | —                   | `client/src/pages/Styleguide.jsx`                         | public        | No        | Sang  |
| `/chat`                    | G3, G6              | `client/src/pages/customer/CustomerChatPage.jsx`          | `customer`    | Yes       | Hiếu  |
| `/lich-chup-cua-toi`       | G7                  | `client/src/pages/customer/MyBookingsPage.jsx`            | `customer`    | Yes       | Huy   |
| `/lich-chup-cua-toi/:code` | G7                  | `client/src/pages/customer/CustomerBookingDetailPage.jsx` | `customer`    | Yes       | Huy   |
| `/bookings/:code/gallery`  | G9                  | `client/src/pages/customer/BookingGalleryPage.jsx`        | `customer`    | Yes       | Huy   |
| `/test-payment/:id`        | G7, G9 (_after G7_) | `client/src/pages/customer/TestPaymentPage.jsx`           | `customer`    | Yes       | Huy   |
| `/admin/tu-van`            | G4, G5, G6          | `client/src/pages/admin/AdminChatPage.jsx`                | `admin`       | Yes       | Hiếu  |
| `/admin/bookings`          | G10                 | `client/src/pages/admin/AdminBookingsPage.jsx`            | `admin`       | Yes       | Hiếu  |
| `/admin/bookings/:code`    | G10                 | `client/src/pages/admin/AdminBookingDetailPage.jsx`       | `admin`       | Yes       | Hiếu  |
| `/staff/jobs`              | G8                  | `client/src/pages/staff/StaffJobsPage.jsx`                | `staff`       | Yes       | Huy   |
| `/staff/jobs/:jobId`       | G8                  | `client/src/pages/staff/StaffJobDetailPage.jsx`           | `staff`       | Yes       | Huy   |
| `/superadmin/accounts`     | G11                 | `client/src/pages/superadmin/SuperadminAccountsPage.jsx`  | `superadmin`  | Yes       | Sang  |
| `/superadmin/settings`     | G11                 | `client/src/pages/superadmin/SuperadminSettingsPage.jsx`  | `superadmin`  | Yes       | Sang  |
| `*`                        | —                   | `client/src/pages/NotFoundPage.jsx`                       | public        | No        | Sang  |

Role landing routes after sign-in: `customer` → `/lich-chup-cua-toi`, `admin` → `/admin/tu-van`, `staff` → `/staff/jobs`, `superadmin` → `/superadmin/accounts`. Signed-in users visiting a route for another role see `client/src/pages/ForbiddenPage.jsx` (403).

## 5. Product owner decisions

TODO

## 6. Libraries

TODO

## 7. Not done

TODO
