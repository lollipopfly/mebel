<?php

namespace Tests\Feature;

// use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_backend_root_opens_the_public_site(): void
    {
        config()->set('services.frontend.url', 'https://site.example.test/');
        $this->get('/')->assertRedirect('https://site.example.test/');
    }
}
