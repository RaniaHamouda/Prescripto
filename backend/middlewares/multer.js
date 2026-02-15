import multer from "multer";

const storage = multer.diskStorage({
  destination: function (req, file, callback) {
    callback(null, "uploads/");
    // حدد مكان حفظ الصور
  },
  filename: function (req, file, callback) {
    callback(null, Date.now() + "-" + file.originalname);
    // اسم فريد للملف
  },
});

const upload = multer({ storage });

export default upload;
