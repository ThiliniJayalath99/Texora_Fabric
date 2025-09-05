import { useNavigate } from "react-router-dom";

const Logo = () => {
  const navigate = useNavigate();

  return (
    <div
      className="flex items-center cursor-pointer"
      onClick={() => navigate("/")}
    >
      <span className="text-2xl font-bold text-gray-800 dark:text-white">
        Texora
      </span>
    </div>
  );
};
export default Logo;
