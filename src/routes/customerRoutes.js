const express = require('express');
const router = express.Router();
const requestController = require('../controllers/requestController');
const userController = require('../controllers/userController');
const reviewController = require('../controllers/reviewController');
const paymentController = require('../controllers/paymentController');
const { authenticateToken } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/authMiddleware');
const { validate, schemas } = require('../middlewares/validationMiddleware');
const { apiLimiter } = require('../middlewares/rateLimitMiddleware');
const uploadMiddleware = require('../middlewares/uploadMiddleware');

// Apply authentication to all routes
router.use(authenticateToken);
router.use(authorize(['customer']));

// Service Request Routes

/**
 * @swagger
 * /api/customer/requests:
 *   post:
 *     summary: Create a new service request
 *     tags: [Customer - Service Requests]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ServiceRequestCreate'
 *     responses:
 *       201:
 *         description: Service request created successfully
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 */
router.post('/requests',
  apiLimiter,
  validate(schemas.serviceRequest),
  requestController.createServiceRequest
);

/**
 * @swagger
 * /api/customer/requests:
 *   get:
 *     summary: Get customer's service requests
 *     tags: [Customer - Service Requests]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, active, completed, cancelled]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 10
 *     responses:
 *       200:
 *         description: Service requests retrieved successfully
 */
router.get('/requests', requestController.getMyRequests);

/**
 * @swagger
 * /api/customer/requests/{requestId}:
 *   get:
 *     summary: Get service request details
 *     tags: [Customer - Service Requests]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: requestId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Service request details retrieved
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
router.get('/requests/:requestId', requestController.getRequestDetails);

/**
 * @swagger
 * /api/customer/requests/{requestId}/cancel:
 *   patch:
 *     summary: Cancel a service request
 *     tags: [Customer - Service Requests]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: requestId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *                 maxLength: 500
 *     responses:
 *       200:
 *         description: Service request cancelled successfully
 */
router.patch('/requests/:requestId/cancel', requestController.cancelRequest);

// Profile Routes

/**
 * @swagger
 * /api/customer/profile:
 *   get:
 *     summary: Get customer profile
 *     tags: [Customer - Profile]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved successfully
 */
router.get('/profile', userController.getProfile);

/**
 * @swagger
 * /api/customer/profile:
 *   patch:
 *     summary: Update customer profile
 *     tags: [Customer - Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateProfileRequest'
 *     responses:
 *       200:
 *         description: Profile updated successfully
 */
router.patch('/profile',
  validate(schemas.updateProfile),
  userController.updateProfile
);

/**
 * @swagger
 * /api/customer/avatar:
 *   post:
 *     summary: Upload customer avatar
 *     tags: [Customer - Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               avatar:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Avatar uploaded successfully
 */
router.post('/avatar',
  uploadMiddleware.single('avatar'),
  userController.uploadAvatar
);

/**
 * @swagger
 * /api/customer/change-password:
 *   patch:
 *     summary: Change customer password
 *     tags: [Customer - Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - currentPassword
 *               - newPassword
 *             properties:
 *               currentPassword:
 *                 type: string
 *               newPassword:
 *                 type: string
 *                 minLength: 6
 *     responses:
 *       200:
 *         description: Password changed successfully
 */
router.patch('/change-password',
  validate(schemas.changePassword),
  userController.changePassword
);

// Review Routes

/**
 * @swagger
 * /api/customer/reviews:
 *   post:
 *     summary: Create a review for completed service
 *     tags: [Customer - Reviews]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ReviewRequest'
 *     responses:
 *       201:
 *         description: Review created successfully
 */
router.post('/reviews',
  validate(schemas.review),
  reviewController.createReview
);

/**
 * @swagger
 * /api/customer/reviews:
 *   get:
 *     summary: Get customer's reviews
 *     tags: [Customer - Reviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 10
 *     responses:
 *       200:
 *         description: Reviews retrieved successfully
 */
router.get('/reviews', reviewController.getReviews);

/**
 * @swagger
 * /api/customer/reviews/{reviewId}:
 *   patch:
 *     summary: Update a review (within 24 hours)
 *     tags: [Customer - Reviews]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: reviewId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               rating:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 5
 *               comment:
 *                 type: string
 *                 minLength: 10
 *                 maxLength: 500
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Review updated successfully
 */
router.patch('/reviews/:reviewId', reviewController.updateReview);

// Payment Routes

/**
 * @swagger
 * /api/customer/payments/create-order:
 *   post:
 *     summary: Create payment order
 *     tags: [Customer - Payments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/PaymentRequest'
 *     responses:
 *       201:
 *         description: Payment order created successfully
 */
router.post('/payments/create-order',
  validate(schemas.payment),
  paymentController.createPaymentOrder
);

/**
 * @swagger
 * /api/customer/payments/verify:
 *   post:
 *     summary: Verify payment
 *     tags: [Customer - Payments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - paymentId
 *               - razorpayPaymentId
 *               - razorpayOrderId
 *               - razorpaySignature
 *             properties:
 *               paymentId:
 *                 type: string
 *               razorpayPaymentId:
 *                 type: string
 *               razorpayOrderId:
 *                 type: string
 *               razorpaySignature:
 *                 type: string
 *     responses:
 *       200:
 *         description: Payment verified successfully
 */
router.post('/payments/verify', paymentController.verifyPayment);

/**
 * @swagger
 * /api/customer/payments/history:
 *   get:
 *     summary: Get payment history
 *     tags: [Customer - Payments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 10
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, success, failed, refunded]
 *     responses:
 *       200:
 *         description: Payment history retrieved successfully
 */
router.get('/payments/history', paymentController.getPaymentHistory);

/**
 * @swagger
 * /api/customer/payments/{paymentId}:
 *   get:
 *     summary: Get payment details
 *     tags: [Customer - Payments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: paymentId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Payment details retrieved successfully
 */
router.get('/payments/:paymentId', paymentController.getPaymentDetails);

// Activity and other routes

/**
 * @swagger
 * /api/customer/activity:
 *   get:
 *     summary: Get customer activity history
 *     tags: [Customer - Activity]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 20
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [service_request, payment, review]
 *     responses:
 *       200:
 *         description: Activity history retrieved successfully
 */
router.get('/activity', userController.getUserActivity);

/**
 * @swagger
 * /api/customer/mechanics:
 *   get:
 *     summary: Find nearby mechanics
 *     tags: [Customer - Mechanics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: latitude
 *         required: true
 *         schema:
 *           type: number
 *       - in: query
 *         name: longitude
 *         required: true
 *         schema:
 *           type: number
 *       - in: query
 *         name: radius
 *         schema:
 *           type: number
 *           default: 10
 *         description: Search radius in kilometers
 *       - in: query
 *         name: specialization
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Nearby mechanics found
 */
// router.get('/mechanics', requestController.findNearbyMechanics);

// Vehicle Management Routes

/**
 * @swagger
 * /api/customer/vehicles:
 *   post:
 *     summary: Add a new vehicle
 *     tags: [Customer - Vehicles]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               make:
 *                 type: string
 *               model:
 *                 type: string
 *               year:
 *                 type: number
 *               licensePlate:
 *                 type: string
 *               color:
 *                 type: string
 *     responses:
 *       201:
 *         description: Vehicle added successfully
 */
router.post('/vehicles',
  apiLimiter,
  userController.addVehicle
);

/**
 * @swagger
 * /api/customer/vehicles:
 *   get:
 *     summary: Get user vehicles
 *     tags: [Customer - Vehicles]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Vehicles retrieved successfully
 */
router.get('/vehicles', userController.getVehicles);

/**
 * @swagger
 * /api/customer/vehicles/{vehicleId}:
 *   patch:
 *     summary: Update a vehicle
 *     tags: [Customer - Vehicles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: vehicleId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Vehicle updated successfully
 */
router.patch('/vehicles/:vehicleId', userController.updateVehicle);

/**
 * @swagger
 * /api/customer/vehicles/{vehicleId}:
 *   delete:
 *     summary: Delete a vehicle
 *     tags: [Customer - Vehicles]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: vehicleId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Vehicle deleted successfully
 */
router.delete('/vehicles/:vehicleId', userController.deleteVehicle);

module.exports = router;
