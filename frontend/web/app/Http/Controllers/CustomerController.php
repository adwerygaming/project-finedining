<?php

namespace App\Http\Controllers;

use App\Support\MockRestaurantData;
use Illuminate\Http\Request;
use Illuminate\View\View;

class CustomerController extends Controller
{
    public function home(): View
    {
        $items = MockRestaurantData::menuItems();
        $featured = array_slice(
            array_values(array_filter($items, fn (array $item): bool => $item['available'])),
            0,
            3
        );

        return view('customer.home', [
            'settings' => MockRestaurantData::settings(),
            'featured' => $featured,
            'gallery' => MockRestaurantData::gallery(),
        ]);
    }

    public function about(): View
    {
        return view('customer.about', [
            'settings' => MockRestaurantData::settings(),
            'gallery' => MockRestaurantData::gallery(),
        ]);
    }

    public function menu(): View
    {
        return view('customer.menu', [
            'settings' => MockRestaurantData::settings(),
            'categories' => MockRestaurantData::menuCategories(),
            'items' => MockRestaurantData::menuItems(),
        ]);
    }

    public function menuDetail(string $id): View
    {
        $items = MockRestaurantData::menuItems();
        $categories = collect(MockRestaurantData::menuCategories())->keyBy('id');
        $item = collect($items)->firstWhere('id', $id);
        $categoryName = $item ? ($categories->get($item['categoryId'])['name'] ?? 'Menu') : 'Menu';

        return view('customer.menu-detail', [
            'settings' => MockRestaurantData::settings(),
            'item' => $item,
            'categoryName' => $categoryName,
        ]);
    }

    public function promotions(): View
    {
        $items = array_values(array_filter(
            MockRestaurantData::menuItems(),
            fn (array $item): bool => $item['available'] && $item['promotionalPrice'] !== null
        ));

        return view('customer.promotions', [
            'settings' => MockRestaurantData::settings(),
            'items' => $items,
        ]);
    }

    public function gallery(): View
    {
        return view('customer.gallery', [
            'settings' => MockRestaurantData::settings(),
            'gallery' => MockRestaurantData::gallery(),
        ]);
    }

    public function contact(): View
    {
        return view('customer.contact', [
            'settings' => MockRestaurantData::settings(),
        ]);
    }

    public function faq(): View
    {
        return view('customer.faq', [
            'settings' => MockRestaurantData::settings(),
            'faqs' => MockRestaurantData::faqs(),
        ]);
    }

    public function dashboard(Request $request): View
    {
        $bookings = MockRestaurantData::guestBookings();
        $activeBookings = array_values(array_filter(
            $bookings,
            fn (array $b): bool => in_array($b['status'], ['Pending', 'Confirmed', 'Checked-In'], true)
        ));
        $recommendedMenu = array_slice(
            array_values(array_filter(MockRestaurantData::menuItems(), fn (array $item): bool => $item['available'])),
            0,
            3
        );

        return view('customer.dashboard', [
            'settings' => MockRestaurantData::settings(),
            'user' => $request->session()->get('auth_user'),
            'bookings' => $bookings,
            'recentBookings' => array_slice($bookings, 0, 3),
            'activeCount' => count($activeBookings),
            'recommendedMenu' => $recommendedMenu,
        ]);
    }

    public function reserve(): View
    {
        $availableTables = array_values(array_filter(
            MockRestaurantData::tables(),
            fn (array $table): bool => !$table['maintenance']
        ));
        $availableMenu = array_values(array_filter(
            MockRestaurantData::menuItems(),
            fn (array $item): bool => $item['available']
        ));

        return view('customer.reserve', [
            'settings' => MockRestaurantData::settings(),
            'tables' => $availableTables,
            'areaLabels' => MockRestaurantData::areaLabels(),
            'bookingOptions' => MockRestaurantData::bookingOptions(),
            'menuItems' => $availableMenu,
        ]);
    }

    public function bookings(): View
    {
        return view('customer.bookings', [
            'settings' => MockRestaurantData::settings(),
            'bookings' => MockRestaurantData::guestBookings(),
        ]);
    }
}
