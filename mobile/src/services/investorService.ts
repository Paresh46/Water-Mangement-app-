import { dataProvider } from './dataProvider';

export const getInvestors = async () => {
  try {
    return await dataProvider.getInvestors();
  } catch (error: any) {
    throw error.response ? error.response.data : (error.message ? error : new Error('Network error'));
  }
};

export const getInvestor = async (id: string) => {
  try {
    return await dataProvider.getInvestor(id);
  } catch (error: any) {
    throw error.response ? error.response.data : (error.message ? error : new Error('Network error'));
  }
};

export const createInvestor = async (investorData: any) => {
  try {
    return await dataProvider.createInvestor(investorData);
  } catch (error: any) {
    throw error.response ? error.response.data : (error.message ? error : new Error('Network error'));
  }
};

export const updateInvestor = async (id: string, investorData: any) => {
  try {
    return await dataProvider.updateInvestor(id, investorData);
  } catch (error: any) {
    throw error.response ? error.response.data : (error.message ? error : new Error('Network error'));
  }
};

export const deleteInvestor = async (id: string) => {
  try {
    return await dataProvider.deleteInvestor(id);
  } catch (error: any) {
    throw error.response ? error.response.data : (error.message ? error : new Error('Network error'));
  }
};
