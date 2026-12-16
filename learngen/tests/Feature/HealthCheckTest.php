<?php

namespace Tests\Feature;

use Tests\TestCase;

class HealthCheckTest extends TestCase
{
    public function test_health_endpoint_responds(): void
    {
        // /up is the endpoint the uptime monitor checks (Chapter 4.7).
        $this->get('/up')->assertOk();
    }
}
