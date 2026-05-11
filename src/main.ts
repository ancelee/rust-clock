import { createApp } from "vue";
import App from "./App.vue";
import Antd, { ConfigProvider } from "ant-design-vue";
import "ant-design-vue/dist/reset.css";

const app = createApp(App);
app.use(Antd);
app.component('ConfigProvider', ConfigProvider);
app.mount("#app");
