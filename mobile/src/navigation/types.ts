export type RootStackParamList = {
  Auth: undefined;
  App: undefined;
  DriverPlaceholder: undefined;
  DriverEntry: undefined;
  InvestorDetail: { investorId: string };
  AddInvestor: { cityId?: string } | undefined;
  AddCity: undefined;
  Credentials: { investorId: string; loginId: string; password?: string };
  // Local Investor Module
  AddLocalInvestor: undefined;
  LocalInvestorPortal: undefined;
  DriverManager: { investorId: string; investorName: string };
  OrderManager: undefined;
  LocalInvestorDriverManagers: undefined;
  DriverManagerPortal: undefined;
  InvestorCredential: { investorId: string };
};

export type AuthStackParamList = {
  GatewaySelector: undefined;
  Login: undefined;
  DriverLogin: undefined;
  ForgotPassword: { email?: string } | undefined;
};

export type AppStackParamList = {
  Home: undefined;
  CityDetail: { cityId: string; cityName: string };
  InvestorDetail: { investorId: string };
  AddInvestor: { cityId?: string } | undefined;
  Credentials: { investorId: string; loginId: string; password?: string };
};

export type MainTabParamList = {
  Dashboard: undefined;
  Cities: undefined;
  Investors: undefined;
  LocalInvestors: undefined;
  Reports: undefined;
  Profile: undefined;
  DriverLogs: undefined;
};

