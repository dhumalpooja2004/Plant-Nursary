<?php
require_once "db.php";

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $result = $conn->query("SELECT id, customer_name, phone, address, items_json, total_price, order_method, created_at FROM orders ORDER BY id DESC");
    $orders = [];
    while ($row = $result->fetch_assoc()) {
        $row['id'] = (int)$row['id'];
        $row['total_price'] = (int)$row['total_price'];
        $row['items'] = json_decode($row['items_json'], true) ?: [];
        unset($row['items_json']);
        $orders[] = $row;
    }
    echo json_encode(["success" => true, "orders" => $orders]);
    exit;
}

if ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    $customerName = trim($data['customer_name'] ?? '');
    $phone = trim($data['phone'] ?? '');
    $address = trim($data['address'] ?? '');
    $items = $data['items'] ?? [];
    $totalPrice = (int)($data['total_price'] ?? 0);
    $orderMethod = trim($data['order_method'] ?? 'Website');

    if ($customerName === '' || $phone === '' || $address === '' || !is_array($items) || count($items) === 0 || $totalPrice <= 0) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Please fill all fields and add items to cart"]);
        exit;
    }

    $itemsJson = json_encode($items, JSON_UNESCAPED_UNICODE);
    $stmt = $conn->prepare("INSERT INTO orders (customer_name, phone, address, items_json, total_price, order_method) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("ssssis", $customerName, $phone, $address, $itemsJson, $totalPrice, $orderMethod);

    if ($stmt->execute()) {
        echo json_encode(["success" => true, "order_id" => $stmt->insert_id, "message" => "Order placed successfully"]);
    } else {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Failed to save order"]);
    }
    $stmt->close();
    exit;
}

http_response_code(405);
echo json_encode(["success" => false, "message" => "Method not allowed"]);
?>
