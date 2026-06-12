extends Area2D

@export var lane_index: int = 0
var input_key = KEY_D
var active_notes = []

func _ready():
	# 根據不同的軌道設定對應的按鍵
	if lane_index == 0: input_key = KEY_D
	elif lane_index == 1: input_key = KEY_F
	elif lane_index == 2: input_key = KEY_J
	elif lane_index == 3: input_key = KEY_K
	
	area_entered.connect(_on_area_entered)
	area_exited.connect(_on_area_exited)

func _input(event):
	# 偵測對應按鍵是否被按下
	if event is InputEventKey and event.pressed and event.physical_keycode == input_key and not event.echo:
		if active_notes.size() > 0:
			# 有音符在區域內 -> 擊中！
			var note = active_notes.pop_front()
			note.hit()
			var main = get_tree().get_first_node_in_group("Main")
			if main:
				main.add_score(100)
			
			# 給個視覺回饋 (閃爍)
			modulate = Color(1.5, 1.5, 1.5)
			await get_tree().create_timer(0.1).timeout
			modulate = Color(1, 1, 1)

func _on_area_entered(area):
	if area.is_in_group("Notes"):
		active_notes.append(area)

func _on_area_exited(area):
	if area.is_in_group("Notes"):
		active_notes.erase(area)
