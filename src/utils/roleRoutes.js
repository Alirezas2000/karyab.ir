// مقصد کاربر بعد از ثبت‌نام
export function getRoleHome(role) {
  if (role === "employer") return "/create-project";
  if (role === "freelancer") return "/complete-profile";
  return "/home";
}