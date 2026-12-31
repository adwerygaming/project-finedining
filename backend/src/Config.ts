import moment from "moment-timezone";

export const config = {
    allowedOrigins: [
        "http://localhost:8000",
        "http://127.0.0.1:8000",
        "http://localhost:7070",
        "http://127.0.0.1:7070",
        "http://10.10.12.3:7070", // tailscale lxc
        "https://assisten04.masdepan.my.id", // domain frontend
        "https://fancydining.masdepan.my.id",
        "https://dapurmbg.masdepan.my.id"
    ],
    openingHour: moment().hour(10).minute(0).second(0),
    closingHour: moment().hour(22).minute(0).second(0),
    diningDuration: moment().hour(1).minute(35).second(0),
};
