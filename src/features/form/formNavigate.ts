import { useNavigate } from "react-router-dom";

import { useFormStore } from "./formStore";

export function useFormNavigate() {
  const navigate = useNavigate();
  const area = useFormStore((s) => s.area);
  const ingredient = useFormStore((s) => s.ingredient);

  return (pathname: string) => {
    const params = new URLSearchParams();
    if (area) params.set("area", area);
    if (ingredient) params.set("ingredient", ingredient);
    navigate({ pathname, search: params.toString() });
  };
}
