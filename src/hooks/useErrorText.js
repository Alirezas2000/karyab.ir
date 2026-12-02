import { useLanguage } from "../contexts/LanguageContext.jsx";
import { formatNumber } from "../utils/format.js";

// errors: { fieldName: { key, params } }   touched: { fieldName: true }
export function useErrorText(errors, touched) {
  const { t, lang } = useLanguage();
  return (name) => {
    const err = errors[name];
    if (!err || !touched[name]) return undefined;
    const params = Object.fromEntries(
      Object.entries(err.params || {}).map(([k, v]) => [k, formatNumber(v, lang)])
    );
    return t(err.key, params);
  };
}