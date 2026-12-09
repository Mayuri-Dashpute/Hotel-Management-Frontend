package com.hotel_frontend;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = "hotel.backend.token=test-only-token-for-context-load")
class HotelFrontendApplicationTests {

	@Test
	void contextLoads() {
	}

}
