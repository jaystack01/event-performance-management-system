const axios = require("axios");

const URL = "http://localhost:3000/api/bookings";

// two different performer tokens
const TOKEN_1 =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6Miwicm9sZSI6InBlcmZvcm1lciIsImVtYWlsIjoicGVyZm9ybWVyMUBleGFtcGxlLmNvbSIsImlhdCI6MTc2OTkzNjkwNSwiZXhwIjoxNzY5OTQwNTA1fQ.qXDKSC_l0xuy8x59F0tLQPCOHs38dPQqBZa3uTtR--M";
const TOKEN_2 =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6Mywicm9sZSI6InBlcmZvcm1lciIsImVtYWlsIjoicGVyZm9ybWVyMkBleGFtcGxlLmNvbSIsImlhdCI6MTc2OTkzNjkzMywiZXhwIjoxNzY5OTQwNTMzfQ.oTl0VOtwwZ4HNOfUj13NSLKu5Z3VL6NFH8gpbwnwz8w";

const payload = {
  event_id: 1,
  start_time: "2026-02-01T15:00:00",
  end_time: "2026-02-01T16:00:00",
};

Promise.allSettled([
  axios.post(URL, payload, {
    headers: { Authorization: `Bearer ${TOKEN_1}` },
  }),
  axios.post(URL, payload, {
    headers: { Authorization: `Bearer ${TOKEN_2}` },
  }),
]).then((results) => {
  console.log(
    results.map((r) => ({
      promise: r.status,
      httpStatus: r.value?.status || r.reason?.response?.status,
      message: r.value?.data || r.reason?.response?.data,
    })),
  );
});
