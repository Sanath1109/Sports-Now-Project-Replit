import { SportTab } from "../SportTab";
import { useState } from "react";

export default function SportTabExample() {
  const [active, setActive] = useState<string>("football");

  return (
    <div className="flex gap-2 flex-wrap">
      <SportTab 
        sport="football" 
        active={active === "football"} 
        onClick={() => setActive("football")}
        count={5}
      />
      <SportTab 
        sport="cricket" 
        active={active === "cricket"} 
        onClick={() => setActive("cricket")}
        count={3}
      />
      <SportTab 
        sport="basketball" 
        active={active === "basketball"} 
        onClick={() => setActive("basketball")}
        count={8}
      />
    </div>
  );
}
