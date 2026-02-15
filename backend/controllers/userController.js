import validator from "validator";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";
import { v2 as cloudinary } from "cloudinary";
import doctorModel from "../models/doctorModel.js";
import appoinmentModel from "../models/appoinmentModel.js";
import axios from "axios";

//api for register user
// ================= REGISTER =================

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    // ✅ check body
    if (!name || !password || !email) {
      return res.json({
        success: false,
        message: "Please fill all the fields",
      });
    }

    // ✅ email format
    if (!validator.isEmail(email)) {
      return res.json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    // ✅ password length
    if (password.length < 8) {
      return res.json({
        success: false,
        message: "Password must be at least 8 characters long",
      });
    }

    // ✅ prevent duplicate user (يمنع E11000)
    const exist = await userModel.findOne({ email });
    if (exist) {
      return res.json({
        success: false,
        message: "User already exists — please login",
      });
    }

    // ✅ hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new userModel({
      name,
      email,
      password: hashedPassword,
    });

    const user = await newUser.save();

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

    res.json({ success: true, token });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// ================= LOGIN =================

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    // ✅ check body
    if (!email || !password) {
      return res.json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await userModel.findOne({ email });

    if (!user) {
      return res.json({
        success: false,
        message: "User not found",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

    res.json({ success: true, token });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// api to get User Profile data
const getProfile = async (req, res) => {
  try {
    const userId = req.userId;
    const userData = await userModel.findById(userId).select("-password");
    res.json({ success: true, userData });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const userId = req.userId;
    const { name, phone, address, dob, gender } = req.body;
    const imageFile = req.file;

    if (!name || !phone || !dob || !gender) {
      return res.json({ success: false, message: "Data Missing" });
    }

    let parsedAddress = {};
    if (address) {
      parsedAddress = JSON.parse(address);
    }

    await userModel.findByIdAndUpdate(userId, {
      name,
      phone,
      address: parsedAddress,
      dob,
      gender,
    });

    if (imageFile) {
      const imageUpload = await cloudinary.uploader.upload(imageFile.path, {
        resource_type: "image",
      });

      await userModel.findByIdAndUpdate(userId, {
        image: imageUpload.secure_url,
      });
    }

    res.json({ success: true, message: "Profile Updated" });
  } catch (error) {
    console.log("UPDATE PROFILE ERROR:", error);
    res.json({ success: false, message: error.message });
  }
};
// API TO BOOK AN APPOINTMENT
const bookAppointment = async (req, res) => {
  try {
    const userId = req.userId; // middleware
    const { docId, slotDate, slotTime } = req.body;

    const docData = await doctorModel.findById(docId).select("-password");

    if (!docData) {
      return res.json({ success: false, message: "Doctor not found" });
    }

    if (!docData.available) {
      return res.json({ success: false, message: "Doctor is not available" });
    }

    let slots_booked = docData.slots_booked || {};

    // Check if the slot is already booked
    if (slots_booked[slotDate]) {
      if (slots_booked[slotDate].includes(slotTime)) {
        return res.json({ success: false, message: "Slot not available" });
      } else {
        slots_booked[slotDate].push(slotTime);
      }
    } else {
      slots_booked[slotDate] = [slotTime];
    }

    const userData = await userModel.findById(userId).select("-password");

    const docDataCopy = { ...docData._doc };
    delete docDataCopy.slots_booked;

    const appoinmtData = {
      userId,
      docId,
      userData,
      docData: docDataCopy,
      slotDate,
      slotTime,
      amount: docData.fees,
      date: Date.now(),
    };

    const newAppoinment = new appoinmentModel(appoinmtData);
    await newAppoinment.save();

    // SAVE new Slots data in doctor
    await doctorModel.findByIdAndUpdate(docId, {
      slots_booked,
    });

    res.json({ success: true, message: "Appointment Booked" });
  } catch (error) {
    console.log("BOOK APPOINTMENT ERROR:", error);
    res.json({ success: false, message: error.message });
  }
};
// Api to got user Appointment for Frontend my-appointment pages

const listAppointment = async (req, res) => {
  try {
    const userId = req.userId;
    const appointments = await appoinmentModel.find({ userId });

    res.json({ success: true, appointments });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// API TO CANCEL APPOINTMENT
const cancelAppoinment = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    const userId = req.userId;

    const appointmentData = await appoinmentModel.findById(appointmentId);

    if (!appointmentData) {
      return res.json({ success: false, message: "Appointment not found" });
    }

    // verify appointment user
    if (appointmentData.userId.toString() !== userId) {
      return res.json({ success: false, message: "Unauthorized Action" });
    }

    // cancel appointment (delete)
    appointmentData.cancelled = true;
    await appointmentData.save();

    // release doctors slot
    const { docId, slotDate, slotTime } = appointmentData;

    const docData = await doctorModel.findById(docId);

    if (docData?.slots_booked?.[slotDate]) {
      docData.slots_booked[slotDate] = docData.slots_booked[slotDate].filter(
        (e) => e !== slotTime,
      );

      await doctorModel.findByIdAndUpdate(docId, {
        slots_booked: docData.slots_booked,
      });
    }

    res.json({ success: true, message: "Appointment Cancelled" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

//  create payment
// export const paymentPaymob = async (req, res) => {
//   try {
//     const { appointmentId } = req.body;

//     const appointment = await appoinmentModel.findById(appointmentId);
//     if (!appointment) {
//       return res
//         .status(400)
//         .json({ success: false, message: "Invalid appointment" });
//     }

//     if (appointment.payment === true) {
//       return res.json({ success: false, message: "Already paid" });
//     }

//     // 1️⃣ Auth Token
//     const authRes = await axios.post(
//       "https://accept.paymob.com/api/auth/tokens",
//       {
//         api_key: process.env.PAYMOB_API_KEY,
//       },
//     );

//     const authToken = authRes.data.token;

//     // 2️⃣ Create Order
//     const orderRes = await axios.post(
//       "https://accept.paymob.com/api/ecommerce/orders",
//       {
//         auth_token: authToken,
//         delivery_needed: false,
//         amount_cents: appointment.amount * 100,
//         currency: "EGP",
//         items: [],
//       },
//     );

//     const orderId = orderRes.data.id;
//     appointment.paymobOrderId = orderId;
//     await appointment.save();

//     // 3️⃣ Payment Key
//     const paymentKeyRes = await axios.post(
//       "https://accept.paymob.com/api/acceptance/payment_keys",
//       {
//         auth_token: authToken,
//         amount_cents: appointment.amount * 100,
//         expiration: 3600,
//         order_id: orderId,
//         billing_data: {
//           apartment: "NA",
//           email: "test@test.com",
//           floor: "NA",
//           first_name: "Test",
//           street: "NA",
//           building: "NA",
//           phone_number: "01000000000",
//           shipping_method: "NA",
//           postal_code: "NA",
//           city: "Cairo",
//           country: "EG",
//           last_name: "User",
//           state: "NA",
//         },
//         currency: "EGP",
//         integration_id: process.env.PAYMOB_INTEGRATION_ID,
//         redirection_url: "http://localhost:5173/payment-success",
//       },
//     );

//     const paymentToken = paymentKeyRes.data.token;

//     return res.json({
//       success: true,
//       iframeUrl: `https://accept.paymob.com/api/acceptance/iframes/${process.env.PAYMOB_IFRAME_ID}?payment_token=${paymentToken}`,
//     });
//   } catch (error) {
//     console.log("PAYMOB ERROR:", error.response?.data || error.message);
//     res.status(500).json({ success: false });
//   }
// };
export const paymentPaymob = async (req, res) => {
  try {
    const { appointmentId } = req.body;

    const appointment = await appoinmentModel.findById(appointmentId);
    if (!appointment) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment",
      });
    }

    if (appointment.payment === true) {
      return res.json({
        success: false,
        message: "Already paid",
      });
    }

    // 1️⃣ Auth Token
    const authRes = await axios.post(
      "https://accept.paymob.com/api/auth/tokens",
      {
        api_key: process.env.PAYMOB_API_KEY,
      },
    );

    const authToken = authRes.data.token;

    // 2️⃣ Create Order
    const orderRes = await axios.post(
      "https://accept.paymob.com/api/ecommerce/orders",
      {
        auth_token: authToken,
        delivery_needed: false,
        amount_cents: appointment.amount * 100,
        currency: "EGP",
        items: [
          {
            name: "Doctor Appointment",
            amount_cents: appointment.amount * 100,
            description: appointment._id.toString(), // 🔥 مهم
          },
        ],
      },
    );

    const orderId = orderRes.data.id;

    // حفظ orderId في Mongo
    appointment.paymobOrderId = Number(orderId);
    await appointment.save();

    // 3️⃣ Payment Key
    const paymentKeyRes = await axios.post(
      "https://accept.paymob.com/api/acceptance/payment_keys",
      {
        auth_token: authToken,
        amount_cents: appointment.amount * 100,
        expiration: 3600,
        order_id: orderId,
        currency: "EGP",
        integration_id: process.env.PAYMOB_INTEGRATION_ID,
        billing_data: {
          apartment: "NA",
          email: "test@test.com",
          floor: "NA",
          first_name: "Test",
          street: "NA",
          building: "NA",
          phone_number: "01000000000",
          shipping_method: "NA",
          postal_code: "NA",
          city: "Cairo",
          country: "EG",
          last_name: "User",
          state: "NA",
        },
        redirection_url: "http://localhost:5173/payment-success",
      },
    );

    const paymentToken = paymentKeyRes.data.token;

    res.json({
      success: true,
      iframeUrl: `https://accept.paymob.com/api/acceptance/iframes/${process.env.PAYMOB_IFRAME_ID}?payment_token=${paymentToken}`,
    });
  } catch (error) {
    console.log("PAYMOB ERROR:", error.response?.data || error.message);
    res.status(500).json({ success: false });
  }
};

// paymob webhook
export const paymobWebhook = async (req, res) => {
  try {
    const obj = req.body?.obj;
    console.log("PAYMOB WEBHOOK BODY:", JSON.stringify(req.body, null, 2));

    if (
      obj?.success === true &&
      obj?.paid_amount_cents > 0 &&
      obj?.order?.items?.length
    ) {
      const appointmentId = obj.order.items[0].description;

      await appoinmentModel.findByIdAndUpdate(
        appointmentId,
        { payment: true },
        { new: true },
      );

      console.log("Payment confirmed & DB updated");
    } else {
      console.log(" Payment failed or declined");
    }

    res.sendStatus(200);
  } catch (err) {
    console.log("WEBHOOK ERROR:", err);
    res.sendStatus(500);
  }
};

export const verifyPayment = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    const appointment = await appoinmentModel.orders.fetch(appointmentId);

    if (appointment?.payment === "paid") {
      await appoinmentModel.orders.findByIdAndDelete(appointmentId);
      return res.json({ success: true, message: "Payment Successful" });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false });
  }
};

//12:09

export {
  registerUser,
  loginUser,
  getProfile,
  updateProfile,
  bookAppointment,
  listAppointment,
  cancelAppoinment,
};
