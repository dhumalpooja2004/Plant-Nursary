<?php
require_once "db.php";

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $result = $conn->query("SELECT id, name, phone, message, created_at FROM inquiries ORDER BY id DESC");
    $inquiries = [];
    while ($row = $result->fetch_assoc()) {
        $inquiries[] = $row;
    }
    echo json_encode(["success" => true, "inquiries" => $inquiries]);
    exit;
}

if ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    $name = trim($data['name'] ?? '');
    $phone = trim($data['phone'] ?? '');
    $message = trim($data['message'] ?? '');

    if ($name === '' || $phone === '' || $message === '') {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "All fields are required"]);
        exit;
    }

    $stmt = $conn->prepare("INSERT INTO inquiries (name, phone, message) VALUES (?, ?, ?)");
    $stmt->bind_param("sss", $name, $phone, $message);

    if ($stmt->execute()) {
        echo json_encode(["success" => true, "message" => "Inquiry submitted successfully"]);
    } else {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Could not save inquiry"]);
    }
    $stmt->close();
    exit;
}

http_response_code(405);
echo json_encode(["success" => false, "message" => "Method not allowed"]);
?>
