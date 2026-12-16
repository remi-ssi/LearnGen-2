<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RateLimitTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_is_limited_per_email(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->post('/login', ['email' => 'student@gmail.com', 'password' => 'wrong-password'])
                ->assertStatus(302);
        }

        $this->post('/login', ['email' => 'student@gmail.com', 'password' => 'wrong-password'])
            ->assertStatus(429);
    }

    public function test_login_limit_for_one_email_does_not_block_another(): void
    {
        for ($i = 0; $i < 6; $i++) {
            $this->post('/login', ['email' => 'first@gmail.com', 'password' => 'wrong-password']);
        }

        $this->post('/login', ['email' => 'second@gmail.com', 'password' => 'wrong-password'])
            ->assertStatus(302);
    }

    public function test_register_is_limited(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->post('/register', [])->assertStatus(302);
        }

        $this->post('/register', [])->assertStatus(429);
    }

    public function test_forgot_password_is_limited(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->post('/forgot-password', [])->assertStatus(302);
        }

        $this->post('/forgot-password', [])->assertStatus(429);
    }

    public function test_session_generation_is_limited_per_user(): void
    {
        $user = User::factory()->create();

        for ($i = 0; $i < 5; $i++) {
            $this->actingAs($user)
                ->postJson('/session/generate', [])
                ->assertStatus(422);
        }

        $this->actingAs($user)
            ->postJson('/session/generate', [])
            ->assertStatus(429)
            ->assertJson(['message' => 'You are generating sessions too quickly. Please wait a minute and try again.']);
    }
}
