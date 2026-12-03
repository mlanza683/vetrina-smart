<!doctype html>
<html lang="it">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>{{ $state['store']['name'] ?? 'VetrinaSmart' }}</title>
    @vite('resources/js/app.jsx')
</head>
<body>
    <div id="root"></div>
    <script>window.studio = {{ Illuminate\Support\Js::from($state) }};</script>
</body>
</html>
