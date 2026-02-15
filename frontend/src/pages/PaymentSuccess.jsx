import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
// import { toast } from "react-toastify";
// import axios from "axios";

const PaymentSuccess = () => {
  // const { backendUrl, token } = useContext(AppContext);
  const navigate = useNavigate();

  useEffect(() => {
    const confirmPayment = async () => {
      try {
        if (window.opener) {
          window.opener.postMessage("payment-success", "*");
          window.close();
        }
        // toast.success("Payment successful");

        navigate("/my-appointment");
      } catch (error) {
        console.log(error);
      }
    };

    confirmPayment();
  }, [navigate]);

  return (
    <div className="flex items-center justify-center h-screen">
      <h2 className="text-2xl font-semibold text-green-600">
        Payment Successful 🎉
      </h2>
    </div>
  );
};

export default PaymentSuccess;
