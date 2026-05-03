"use client";

import dynamic from "next/dynamic";
import "swagger-ui-react/swagger-ui.css";

const SwaggerUI = dynamic(() => import("swagger-ui-react"), { ssr: false });

const ApiDocsPage = () => {
  return (
    <div className="min-h-screen bg-white text-black">
      <SwaggerUI url="/api/openapi.json" />
    </div>
  );
};

export default ApiDocsPage;
