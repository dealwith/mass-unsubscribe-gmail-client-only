from PIL import Image, ImageDraw

def create_icon(size):
    img = Image.new('RGB', (size, size), color='#4285F4')
    draw = ImageDraw.Draw(img)
    
    line_width = max(2, size // 10)
    check_size = int(size * 0.6)
    center_x = size // 2
    center_y = size // 2
    
    points = [
        (center_x - check_size//3, center_y),
        (center_x - check_size//10, center_y + check_size//4),
        (center_x + check_size//2.5, center_y - check_size//4)
    ]
    
    draw.line(points, fill='white', width=line_width)
    
    return img

create_icon(16).save('icon16.png')
create_icon(48).save('icon48.png')
create_icon(128).save('icon128.png')

print("Icons created successfully!")
