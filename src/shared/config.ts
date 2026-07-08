export const config = {
  port: Number(process.env.PORT || 3000),
  sapBaseUrl: process.env.SAP_BASE_URL || "",
  dbUrl: process.env.DB_URL || ""
};
