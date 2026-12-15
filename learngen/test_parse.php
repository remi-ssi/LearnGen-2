<?php
$text = <<<EOF
```json
  {
    "title": "Trial",
    "technique": "pomodoro",
    "difficulty": "easy",
    "overview": "This session will introduce the concept of religion in a globalized world, covering its definition, key characteristics of major religions, and its intricate relationship with economic structures and globalization processes. We'll explore how religion influences and"
  }
```
EOF;

$cleaned = trim($text);
if (str_starts_with($cleaned, '```')) {
    $cleaned = preg_replace('/^```(?:json)?\s*/i', '', $cleaned) ?? $cleaned;
    $cleaned = preg_replace('/\s*```$/s', '', $cleaned) ?? $cleaned;
    $cleaned = trim($cleaned);
}
echo "Cleaned:\n$cleaned\n";
$decoded = json_decode($cleaned, true);
echo "Error: " . json_last_error_msg() . "\n";
var_dump($decoded);
