<?php
require_once "db.php";

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $result = $conn->query("SELECT id, name, category, price, in_stock, description FROM plants ORDER BY id ASC");
    $plants = [];
    while ($row = $result->fetch_assoc()) {
        $row['id'] = (int)$row['id'];
        $row['price'] = (int)$row['price'];
        $row['in_stock'] = (int)$row['in_stock'];
        $plants[] = $row;
    }
    echo json_encode(["success" => true, "plants" => $plants]);
    exit;
}

if ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    $action = $data['action'] ?? 'add';

    if ($action === 'add') {
        $name = trim($data['name'] ?? '');
        $category = trim($data['category'] ?? '');
        $price = (int)($data['price'] ?? 0);
        $inStock = isset($data['in_stock']) ? ((int)$data['in_stock'] ? 1 : 0) : 1;
        $description = trim($data['description'] ?? '');

        if ($name === '' || $category === '' || $price <= 0) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Name, category, and valid price are required"]);
            exit;
        }

        $stmt = $conn->prepare("INSERT INTO plants (name, category, price, in_stock, description) VALUES (?, ?, ?, ?, ?)");
        $stmt->bind_param("ssiis", $name, $category, $price, $inStock, $description);
        if ($stmt->execute()) {
            echo json_encode(["success" => true, "id" => $stmt->insert_id, "message" => "Plant added successfully"]);
        } else {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Failed to add plant"]);
        }
        $stmt->close();
        exit;
    }

    if ($action === 'update') {
        $id = (int)($data['id'] ?? 0);
        $price = (int)($data['price'] ?? 0);
        $inStock = isset($data['in_stock']) ? ((int)$data['in_stock'] ? 1 : 0) : 1;

        if ($id <= 0 || $price <= 0) {
            http_response_code(400);
            echo json_encode(["success" => false, "message" => "Invalid plant ID or price"]);
            exit;
        }

        $stmt = $conn->prepare("UPDATE plants SET price = ?, in_stock = ? WHERE id = ?");
        $stmt->bind_param("iii", $price, $inStock, $id);
        if ($stmt->execute()) {
            echo json_encode(["success" => true, "message" => "Plant updated successfully"]);
        } else {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Failed to update plant"]);
        }
        $stmt->close();
        exit;
    }
}

http_response_code(405);
echo json_encode(["success" => false, "message" => "Method not allowed"]);
?>
