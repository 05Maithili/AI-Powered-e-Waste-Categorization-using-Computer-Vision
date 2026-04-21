import torch
import torch.nn as nn
import torch.optim as optim
from torchvision import datasets, transforms, models
import os
import json
import time

# Dataset settings
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROJECT_ROOT = os.path.dirname(BASE_DIR)
DATASET_DIR = os.path.join(PROJECT_ROOT, 'dataset', 'modified-dataset')

TRAIN_DIR = os.path.join(DATASET_DIR, 'train')
VAL_DIR = os.path.join(DATASET_DIR, 'val')

def train_model():
    print(f"Loading dataset from {DATASET_DIR}...")
    if not os.path.exists(TRAIN_DIR):
        print(f"Error: dataset not found at {TRAIN_DIR}")
        return

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Using device: {device}")

    # Enhanced ImageNet transforms for better generalization
    data_transforms = {
        'train': transforms.Compose([
            transforms.RandomResizedCrop(224, scale=(0.8, 1.0)),
            transforms.RandomHorizontalFlip(),
            transforms.RandomRotation(15),
            transforms.ColorJitter(brightness=0.2, contrast=0.2),
            transforms.ToTensor(),
            transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
        ]),
        'val': transforms.Compose([
            transforms.Resize(256),
            transforms.CenterCrop(224),
            transforms.ToTensor(),
            transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
        ]),
    }

    image_datasets = {
        'train': datasets.ImageFolder(TRAIN_DIR, data_transforms['train']),
        'val': datasets.ImageFolder(VAL_DIR, data_transforms['val']) if os.path.exists(VAL_DIR) else None
    }
    
    dataloaders = {
        'train': torch.utils.data.DataLoader(image_datasets['train'], batch_size=32, shuffle=True, num_workers=0)
    }
    if image_datasets['val']:
        dataloaders['val'] = torch.utils.data.DataLoader(image_datasets['val'], batch_size=32, shuffle=False, num_workers=0)

    class_names = image_datasets['train'].classes
    num_classes = len(class_names)
    print(f"Classes ({num_classes}): {class_names}")

    print("Loading pre-trained MobileNetV3-Small...")
    # Load light-weight model
    model = models.mobilenet_v3_small(pretrained=True)
    
    # Freeze the feature layers
    for param in model.parameters():
        param.requires_grad = False
        
    # Replace the final classification head
    in_features = model.classifier[3].in_features
    model.classifier[3] = nn.Linear(in_features, num_classes)
    
    # Only train the newly added layer
    model = model.to(device)
    optimizer = optim.Adam(model.classifier[3].parameters(), lr=0.002)
    scheduler = optim.lr_scheduler.StepLR(optimizer, step_size=3, gamma=0.5)
    criterion = nn.CrossEntropyLoss()

    num_epochs = 8 
    print("Training the final classification head for more epochs...")

    for epoch in range(num_epochs):
        since = time.time()
        print(f'Epoch {epoch}/{num_epochs - 1}')
        print('-' * 10)

        for phase in ['train', 'val']:
            if phase == 'val' and not dataloaders.get('val'):
                continue
                
            model.train() if phase == 'train' else model.eval()
            
            running_loss = 0.0
            running_corrects = 0

            for inputs, labels in dataloaders[phase]:
                inputs = inputs.to(device)
                labels = labels.to(device)

                optimizer.zero_grad()
                
                with torch.set_grad_enabled(phase == 'train'):
                    outputs = model(inputs)
                    _, preds = torch.max(outputs, 1)
                    loss = criterion(outputs, labels)

                    if phase == 'train':
                        loss.backward()
                        optimizer.step()

                running_loss += loss.item() * inputs.size(0)
                running_corrects += torch.sum(preds == labels.data)

            if phase == 'train':
                scheduler.step()

            epoch_loss = running_loss / len(image_datasets[phase])
            epoch_acc = running_corrects.double() / len(image_datasets[phase])
            
            print(f'{phase.capitalize()} Loss: {epoch_loss:.4f} Acc: {epoch_acc:.4f}')

        print(f"Time taken: {time.time() - since:.0f} seconds")

    # Save the architecture and state dict
    save_dir = os.path.join(BASE_DIR, 'ml', 'model')
    os.makedirs(save_dir, exist_ok=True)
    
    model_info = {
        'class_names': class_names,
        'state_dict': model.state_dict()
    }
    
    save_path = os.path.join(save_dir, 'vision_model.pth')
    torch.save(model_info, save_path)
    print(f"Model successfully saved to {save_path}")

if __name__ == '__main__':
    train_model()
