const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const pool = require('../config/db');

// @desc    Create Stripe checkout session for a course
// @route   POST /api/payments/create-checkout-session
// @access  Private (Student)
exports.createCheckoutSession = async (req, res) => {
    const { courseId } = req.body;
    const studentId = req.user.id;

    try {
        // Fetch course details from DB
        const courseQuery = 'SELECT title, price FROM courses WHERE course_id = $1';
        const courseResult = await pool.query(courseQuery, [courseId]);

        if (courseResult.rows.length === 0) {
            return res.status(404).json({ message: 'Course not found' });
        }

        const course = courseResult.rows[0];

        // Create a Stripe checkout session
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'usd',
                        product_data: {
                            name: course.title,
                        },
                        unit_amount: Math.round(course.price * 100), // Stripe expects amounts in cents
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: `${process.env.FRONTEND_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.FRONTEND_URL}/cancel`,
            client_reference_id: studentId,
            metadata: {
                courseId: courseId,
                studentId: studentId
            }
        });

        res.json({ id: session.id, url: session.url });
    } catch (error) {
        console.error('Stripe session creation error:', error);
        res.status(500).json({ message: 'Payment gateway error' });
    }
};

// @desc    Stripe Webhook to handle successful payment and auto-enroll
// @route   POST /api/payments/webhook
// @access  Public (Called by Stripe)
exports.stripeWebhook = async (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;

    try {
        // Note: req.body must be raw buffer for Stripe webhook verification
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (err) {
        console.error('Webhook signature verification failed.', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the checkout.session.completed event
    if (event.type === 'checkout.session.completed') {
        const session = event.data.object;
        
        const studentId = session.metadata.studentId;
        const courseId = session.metadata.courseId;

        // Auto-enroll the student directly into the Database using the webhook metadata
        try {
            const enrollQuery = `
                INSERT INTO enrollments (student_id, course_id, status)
                VALUES ($1, $2, 'Active')
                ON CONFLICT DO NOTHING
            `;
            await pool.query(enrollQuery, [studentId, courseId]);
            console.log(`[Stripe Webhook] Successfully enrolled student ${studentId} in course ${courseId}`);
        } catch (dbError) {
            console.error('[Stripe Webhook] Error auto-enrolling:', dbError);
        }
    }

    // Acknowledge receipt to Stripe
    res.json({ received: true });
};
