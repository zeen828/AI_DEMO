extends Area2D

var speed = 400.0
var is_hit = false

func _ready():
	add_to_group("Notes")

func _process(delta):
	if not is_hit:
		position.y += speed * delta
		
		# 超過判定區且沒被按掉，算 MISS
		if position.y > 650:
			var main = get_tree().get_first_node_in_group("Main")
			if main:
				main.reset_combo()
			queue_free()

func hit():
	is_hit = true
	queue_free()
