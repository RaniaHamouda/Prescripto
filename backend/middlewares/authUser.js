import jwt from "jsonwebtoken";

//user authentication middleware
const authDoctor = async (req, res, next) => {
  try {
    const { dtoken } = req.headers;
    if (!dtoken) {
      return res.json({ success: false, message: "Please login to continue" });
    }
    const token_decoded = jwt.verify(dtoken, process.env.JWT_SECRET);

    req.body.docId = token_decoded.id;

    next();
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

export default authDoctor;
