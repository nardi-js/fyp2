import api from "../../lib/api";

export const helpService = {
  sendMessage: async ({ message, history = [] }) => {
    const response = await api.post("/help/chat", {
      message,
      history,
    });
    return response.data?.data;
  },
};

export default helpService;
